import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

type RateLimitResult = { allowed: boolean; reason?: string };

const PER_IP = 15;
const GLOBAL = 100;
const WINDOW_MS = 60_000;
const BUSY_MSG = 'Server is busy. Try again in a minute.';
const SLOW_MSG = 'Slow down — too many messages. Try again in a minute.';

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const upstashConfigured = !!url && !!token;

const redis = upstashConfigured ? new Redis({ url, token }) : null;
const mkLimiter = (tokens: number, prefix: string) =>
  redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(tokens, '60 s'), prefix, analytics: true }) : null;

const perIpLimiter = mkLimiter(PER_IP, 'chat:ip');
const globalLimiter = mkLimiter(GLOBAL, 'chat:global');

const memMap = new Map<string, { start: number; count: number }>();
let memGlobal = { start: Date.now(), count: 0 };

if (!upstashConfigured && typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, rec] of memMap) if (now - rec.start > WINDOW_MS * 5) memMap.delete(ip);
  }, 5 * WINDOW_MS);
}

function memCheck(ip: string): RateLimitResult {
  const now = Date.now();
  if (now - memGlobal.start > WINDOW_MS) memGlobal = { start: now, count: 0 };
  if (++memGlobal.count > GLOBAL) return { allowed: false, reason: BUSY_MSG };

  const rec = memMap.get(ip);
  if (!rec || now - rec.start > WINDOW_MS) {
    memMap.set(ip, { start: now, count: 1 });
    return { allowed: true };
  }
  return ++rec.count > PER_IP ? { allowed: false, reason: SLOW_MSG } : { allowed: true };
}

export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  if (!upstashConfigured) return memCheck(ip);
  const [globalRes, ipRes] = await Promise.all([globalLimiter!.limit('site'), perIpLimiter!.limit(ip || 'unknown')]);
  if (!globalRes.success) return { allowed: false, reason: BUSY_MSG };
  if (!ipRes.success) return { allowed: false, reason: SLOW_MSG };
  return { allowed: true };
}

export const rateLimitMode = upstashConfigured ? 'upstash' : 'in-memory';
console.log(`[ratelimit] mode=${rateLimitMode}`);
