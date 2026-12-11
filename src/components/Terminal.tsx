"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import songdata from '../../content/shortlist/songs.json';
import moviedata from '../../content/shortlist/movies.json';
import booksdata from '../../content/shortlist/books.json';
import summerdata from '../../content/shortlist/summer.json';
import ballparkdata from '../../content/shortlist/ballparks.json';
import sitedata from '../../content/site.json';
import personality from '../../content/personality.json';
import projdata from '../../content/projects.json';
import type { Review } from '@/types/content';

const FONT_FAMILY = '"JetBrains Mono", "Fira Code", "SF Mono", Consolas, monospace';
const G = '\x1b[38;5;79m', M = '\x1b[38;5;244m', W = '\x1b[1;38;5;250m', U = '\x1b[4;38;5;81m';
const B = '\x1b[1m', R = '\x1b[0m', BG = '\x1b[1;38;5;79m';
const hdr = (t: string) => `\n${BG}━━━ ${t} ━━━${R}\n\n`;

const ANSI_BASE = ['#1a1b26', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#c0caf5'];
const ANSI_STD16 = [
  '#000000', '#cd0000', '#00cd00', '#cdcd00', '#0000ee', '#cd00cd', '#00cdcd', '#e5e5e5',
  '#7f7f7f', '#ff0000', '#00ff00', '#ffff00', '#5c5cff', '#ff00ff', '#00ffff', '#ffffff',
];
const LEVELS = [0, 95, 135, 175, 215, 255];

const ansi256 = (n: number) => {
  if (n < 16) return ANSI_STD16[n];
  if (n < 232) {
    const k = n - 16;
    return `rgb(${LEVELS[Math.floor(k / 36)]}, ${LEVELS[Math.floor((k % 36) / 6)]}, ${LEVELS[k % 6]})`;
  }
  const v = 8 + (n - 232) * 10;
  return `rgb(${v}, ${v}, ${v})`;
};

const parseAnsi = (text: string) => {
  const segments: { text: string; style: React.CSSProperties }[] = [];
  const regex = /\x1b\[([0-9;]*)m/g;
  let last = 0;
  let style: React.CSSProperties = {};
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) segments.push({ text: text.slice(last, m.index), style: { ...style } });
    const codes = m[1].split(';').map(Number);
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (c === 0) style = {};
      else if (c === 1) style.fontWeight = 'bold';
      else if (c === 2) style.opacity = 0.7;
      else if (c === 3) style.fontStyle = 'italic';
      else if (c === 4) style.textDecoration = 'underline';
      else if (c === 5 || c === 6) style.animation = 'blink 1s step-end infinite';
      else if (c === 7) style.filter = 'invert(1)';
      else if (c === 8) style.opacity = 0;
      else if (c === 9) style.textDecoration = 'line-through';
      else if (c >= 30 && c <= 37) style.color = ANSI_BASE[c - 30];
      else if (c >= 40 && c <= 47) style.backgroundColor = ANSI_BASE[c - 40];
      else if (c >= 90 && c <= 97) style.color = c === 90 ? '#414868' : ANSI_BASE[c - 90];
      else if (c === 38 && codes[i + 1] === 5) { style.color = ansi256(codes[i + 2]); i += 2; }
      else if (c === 38 && codes[i + 1] === 2) { style.color = `rgb(${codes[i + 2]}, ${codes[i + 3]}, ${codes[i + 4]})`; i += 4; }
    }
    last = regex.lastIndex;
  }
  if (last < text.length) segments.push({ text: text.slice(last), style: { ...style } });
  return segments.length ? segments : [{ text, style: {} }];
};

const ENV: Record<string, string> = {
  USER: 'aadit', HOME: '/home/aadit', PWD: '/home/aadit', SHELL: '/bin/bash',
  TERM: 'xterm-256color', LANG: 'en_US.UTF-8', EDITOR: 'nvim',
  PATH: '/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin', COLORTERM: 'truecolor',
  TERM_PROGRAM: 'ghostty', TERM_PROGRAM_VERSION: '0.14.2', XDG_SESSION_TYPE: 'tty',
  GIT_BRANCH: 'main', NODE_VERSION: 'v20.10.0', HOSTNAME: 'portfolio',
};

const FS: Record<string, string[]> = {
  '/home/aadit': ['about.txt', 'skills.txt', 'socials.txt', 'projects/', '.config/', '.ssh/', 'resume.pdf', '.bashrc', '.gitconfig'],
  '/home/aadit/projects': ['portfolio/', 'dotfiles/', 'scripts/'],
  '/home/aadit/.config': ['nvim/', 'ghostty/', 'tmux/'],
};

const BANNER = `${G}
    █████╗  █████╗ ██████╗ ██╗████████╗   ███████╗██╗  ██╗
   ██╔══██╗██╔══██╗██╔══██╗██║╚══██╔══╝   ██╔════╝██║  ██║
   ███████║███████║██║  ██║██║   ██║      ███████╗███████║
   ██╔══██║██╔══██║██║  ██║██║   ██║      ╚════██║██╔══██║
   ██║  ██║██║  ██║██████╔╝██║   ██║  ██╗ ███████║██║  ██║
   ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ ╚═╝   ╚═╝  ╚═╝ ╚══════╝╚═╝  ╚═╝
${R}`;

const BANNER_MOBILE = `${G}
  █████╗  █████╗ ██████╗ ██╗████████╗
 ██╔══██╗██╔══██╗██╔══██╗██║╚══██╔══╝
 ███████║███████║██║  ██║██║   ██║
 ██╔══██║██╔══██║██║  ██║██║   ██║
 ██║  ██║██║  ██║██████╔╝██║   ██║
 ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ ╚═╝   ╚═╝
           ███████╗██╗  ██╗
           ██╔════╝██║  ██║
           ███████╗███████║
           ╚════██║██╔══██║
       ██╗ ███████║██║  ██║
       ╚═╝ ╚══════╝╚═╝  ╚═╝
${R}`;

const systemInfo = (pid: number) =>
  `${BG}aadit.sh${R} ${M}—${R} \x1b[38;5;250mv2.0.0${R} ${M}(pid: ${pid})${R}\n\n${G}◉${R} ${B}${sitedata.major}${R} @ ${sitedata.school}\n${G}◉${R} Building for the web\n\n`;

const HELP_TEXT = `${hdr('COMMANDS')}${W}Navigation${R} ${M}(use directly or with 'cd')${R}
  ${G}about${R}      Who I am
  ${G}skills${R}     Technical stack
  ${G}projects${R}   View my projects
  ${G}socials${R}    Find me online
  ${G}resume${R}     Download resume

${W}Media${R}
  ${G}shortlist${R}  Overview of every list
  ${G}songs${R}      Song of the month
  ${G}movies${R}     Movie of the month
  ${G}books${R}      Currently reading
  ${G}summer${R}     Summer 26 list
  ${G}ballparks${R}  Ballparks visited
  ${G}reviews${R}    Film & TV reviews
${W}Interactive${R}
  ${G}chat${R}       Chat with AI Aadit

${W}System${R}
  ${G}neofetch${R}   System info
  ${G}ls${R}         List files
  ${G}clear${R}      Clear terminal\n\n`;

const ABOUT_TEXT = `${hdr('ABOUT')}${sitedata.bio}\n\n${W}Currently interested in:${R}\n${sitedata.interests.map(i => `  ${G}❯${R} ${i}`).join('\n')}\n\n${W}Experience:${R}\n${sitedata.work.map(w => `  ${G}❯${R} ${B}${w.company}${R} — ${M}${w.description}${R}`).join('\n')}\n\n`;
const SKILLS_TEXT = `${hdr('SKILLS')}${W}Technical Stack${R}\n${sitedata.skills.map(s => `  ${G}❯${R} ${s}`).join('\n')}\n\n`;
const SOCIALS_TEXT = `${hdr('SOCIALS')}Find me on the internet:\n\n${Object.values(sitedata.socials).map((s: { label: string; url: string; address?: string }) => `${G}◉${R} ${B}${s.label}${R}\n  ${U}${s.address || s.url.replace(/^https:\/\/|^mailto:/, '')}${R}`).join('\n\n')}\n\n`;
const PROJECTS_TEXT = `${hdr('PROJECTS')}${projdata.map((p, i) => `${W}[${i + 1}] ${p.title}${R}\n    ${G}❯${R} ${p.tagline}\n    ${M}${p.description}${R}\n    ${M}Stack:${R} ${p.technologies.join(', ')}\n    ${U}${(p.github || p.live).replace('https://', '')}${R}`).join('\n\n')}\n\n`;

type SummerItem = { text: string; done?: boolean; children?: { text: string; done?: boolean }[] };
const songLine = (s: (typeof songdata)[number]) => `${G}❯${R} ${W}${s.month} ${s.year}${R}  ${s.title} — ${M}${s.artist}${R}`;
const movieLine = (m: (typeof moviedata)[number]) => `${G}❯${R} ${W}${m.month} ${m.year}${R}  ${m.title} — ${M}${m.director}${R}`;
const bookLine = (b: (typeof booksdata)[number]) => `${G}${b.done ? '✓' : '❯'}${R} ${b.done ? `\x1b[9;38;5;244m${b.title}${R}` : b.title}${b.author ? ` — ${M}${b.author}${R}` : ''}`;
const summerLine = (item: SummerItem) => {
  const done = item.children?.length ? item.children.every(c => c.done) : item.done;
  return `${done ? `${G}[x]` : `${M}[ ]`}${R} ${item.text}`;
};
const summerLineFull = (item: SummerItem) =>
  item.children?.length
    ? `${summerLine(item)}\n${item.children.map(c => `      ${c.done ? `${G}✓` : `${M}·`}${R} ${c.done ? `\x1b[9;38;5;244m` : `\x1b[38;5;250m`}${c.text}${R}`).join('\n')}`
    : summerLine(item);
const ballparkLine = (p: (typeof ballparkdata)[number], i: number) =>
  `${G}❯${R} ${W}${i + 1}.${R} ${p.name} — ${M}${p.team} · ${p.city}${R}${p.date ? `  ${M}(${p.date})${R}` : ''}`;

const SONGS_TEXT = `${hdr('SONG OF THE MONTH')}${[...songdata].reverse().map(s => `${songLine(s)}\n    ${U}${s.spotify.replace('https://', '')}${R}`).join('\n\n')}\n`;
const MOVIES_TEXT = `${hdr('MOVIE OF THE MONTH')}${[...moviedata].reverse().map(m => `${movieLine(m)}\n    ${U}${m.imdb.replace('https://', '')}${R}`).join('\n\n')}\n`;
const BOOKS_TEXT = `${hdr('CURRENTLY READING')}${booksdata.length ? booksdata.map(bookLine).join('\n') : `  ${M}Nothing on the shelf yet.${R}`}\n`;
const SUMMER_TEXT = `${hdr('SUMMER 26')}${summerdata.map(summerLineFull).join('\n')}\n`;
const BALLPARKS_TEXT = `${hdr('BALLPARKS')}${ballparkdata.map(ballparkLine).join('\n')}\n\n${M}${ballparkdata.length} ballparks · ${new Set(ballparkdata.map(p => p.team)).size} of 30 MLB teams${R}\n`;
const SHORTLIST_TEXT = (() => {
  const sec = (label: string, cmd: string, body: string) => `${W}${label}${R}  ${M}· type '${cmd}' for all${R}\n${body}`;
  return `${hdr('SHORTLIST')}${[
    sec('Song of the month', 'songs', [...songdata].reverse().slice(0, 3).map(songLine).join('\n')),
    sec('Movie of the month', 'movies', [...moviedata].reverse().slice(0, 3).map(movieLine).join('\n')),
    sec('Currently reading', 'books', booksdata.length ? booksdata.slice(0, 3).map(bookLine).join('\n') : `  ${M}nothing yet${R}`),
    sec('Summer 26', 'summer', summerdata.slice(0, 3).map(summerLine).join('\n')),
    sec('Ballparks', 'ballparks', ballparkdata.slice(0, 3).map(ballparkLine).join('\n')),
  ].join('\n\n')}\n\n${M}Showing up to 3 per list — run a category name for the rest.${R}\n`;
})();

const COMMANDS = [
  'help', 'about', 'projects', 'skills', 'shortlist', 'songs', 'movies', 'books', 'summer', 'ballparks', 'reviews',
  'resume', 'socials', 'chat', 'clear', 'ls', 'pwd', 'cd', 'cat', 'echo', 'env', 'whoami', 'date', 'neofetch', 'exit',
  'history', 'which', 'man', 'grep', 'head', 'tail', 'tree',
];

const URL_RE = /((?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.(?:com|org|net|io|dev|co|me|app|xyz|tech|ai|gg|tv|fm|so)(?:\/[^\s]*)?)/g;

type ChatTurn = { role: 'user' | 'assistant'; content: string };
type TerminalLine = { type: string; content?: string; id?: number; isChat?: boolean };
type ReviewsState = { selectedIndex: number; filterType: string; sortBy: string; sortDir: string; searchQuery: string; viewingReview: number | null };
type Tab = {
  id: number; pid: number; lines: TerminalLine[]; commandHistory: string[]; historyIndex: number;
  currentInput: string; cursorPosition: number; isInChatMode: boolean; chatHistory: ChatTurn[];
  isTyping: boolean; interactiveMode: string | null; reviewsState: ReviewsState;
};

const INIT_REVIEWS: ReviewsState = { selectedIndex: 0, filterType: 'all', sortBy: 'date', sortDir: 'desc', searchQuery: '', viewingReview: null };
const getBanner = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? BANNER_MOBILE : BANNER);
const makeTab = (id: number, pid: number): Tab => ({
  id, pid,
  lines: [{ type: 'raw', content: getBanner() }, { type: 'raw', content: systemInfo(pid) }],
  commandHistory: [], historyIndex: -1, currentInput: '', cursorPosition: 0,
  isInChatMode: false, chatHistory: [], isTyping: false, interactiveMode: null, reviewsState: { ...INIT_REVIEWS },
});

const fmtUptime = (s: number) =>
  [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');

const filterReviews = (reviews: Review[], state: ReviewsState) =>
  reviews
    .filter(r => (state.filterType === 'all' || r.type === state.filterType) && (!state.searchQuery || r.title.toLowerCase().includes(state.searchQuery.toLowerCase())))
    .sort((a, b) => {
      const diff = state.sortBy === 'rating' ? b.rating - a.rating : new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime();
      return state.sortDir === 'desc' ? diff : -diff;
    });

const renderReviewsTUI = (reviews: Review[], state: ReviewsState) => {
  const filtered = filterReviews(reviews, state);
  const { selectedIndex, filterType, sortBy, sortDir, searchQuery: sq, viewingReview } = state;
  const ratingColor = (r: number) => (r >= 8 ? '79' : r >= 7 ? '208' : '196');
  const rule = `  ${M}─────────────────────────────────────────────────────────────────${R}`;

  if (viewingReview !== null) {
    const r = filtered[viewingReview];
    if (!r) return '\x1b[31mError: Review not found\x1b[0m';
    const body = r.review ? r.review.split('\n').map(l => `  ${l}`).join('\n') : `  ${M}No review text available.${R}`;
    return `\n${BG}┌──────────────────────────────────────────────────────────────────┐\n│  ${r.title.toUpperCase().padEnd(62)}│\n└──────────────────────────────────────────────────────────────────┘${R}\n\n  ${M}Type:${R}     ${r.type === 'movie' ? 'FILM' : 'SHOW'}\n  ${M}Director:${R} ${r.artist}\n  ${M}Rating:${R}   \x1b[1;38;5;${ratingColor(r.rating)}m${r.rating}/10${R}\n  ${M}Reviewed:${R} ${new Date(r.reviewDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}\n\n${rule}\n\n${body}\n\n${rule}\n  ${M}Press${R} ${BG}q${R} ${M}or${R} ${BG}ESC${R} ${M}to go back${R}\n\n`;
  }

  const avg = reviews.length ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : '0.0';
  const movies = reviews.filter(r => r.type === 'movie').length;
  const start = Math.max(0, selectedIndex - 5);
  const rows = filtered.length === 0
    ? `\n  ${M}No reviews found.${R}\n`
    : filtered.slice(start, start + 12).map((r, offset) => {
        const sel = start + offset === selectedIndex;
        const icon = r.type === 'movie' ? '\x1b[38;5;81m■\x1b[0m' : '\x1b[38;5;168m●\x1b[0m';
        return `  ${sel ? `${BG}❯${R}` : ' '} ${icon} ${sel ? BG : '\x1b[38;5;250m'}${r.title.substring(0, 35).padEnd(35)}${R} \x1b[38;5;${ratingColor(r.rating)}m${r.rating.toFixed(1).padStart(4)}${R} ${M}${r.artist.substring(0, 15)}${R}\n`;
      }).join('') + (filtered.length > 12 ? `\n  ${M}... ${filtered.length - 12} more items (scroll with ↑↓)${R}\n` : '');

  const filterBadge = filterType === 'all' ? `${BG}all${R}` : filterType === 'movie' ? `\x1b[1;38;5;81mfilms${R}` : `\x1b[1;38;5;168mshows${R}`;
  return `\n${BG}┌──────────────────────────────────────────────────────────────────┐\n│  REVIEWS                                            ${M}[TUI v1.0.0]${BG} │\n└──────────────────────────────────────────────────────────────────┘${R}\n\n  \x1b[38;5;250mStats:${R} ${G}${reviews.length}${R} total  ${M}│${R}  ${G}${avg}${R} avg  ${M}│${R}  \x1b[38;5;81m${movies}${R} films  ${M}│${R}  \x1b[38;5;168m${reviews.length - movies}${R} shows\n  \x1b[38;5;250mFilter:${R} ${filterBadge}  ${M}│${R}  \x1b[38;5;250mSort:${R} ${sortBy} ${sortDir === 'desc' ? '↓' : '↑'}${sq ? `  ${M}│${R}  \x1b[38;5;250mSearch:${R} "${sq}"` : ''}\n\n${rule}\n${rows}\n${rule}\n  ${M}↑↓${R} Navigate  ${M}│${R}  ${M}Enter${R} View  ${M}│${R}  ${M}f${R} Filter  ${M}│${R}  ${M}s${R} Sort  ${M}│${R}  ${M}/${R} Search  ${M}│${R}  ${M}q${R} Quit\n\n`;
};

const renderAnsiText = (text = '') =>
  parseAnsi(text).map((seg, i) => {
    const parts = seg.text.split(URL_RE);
    if (parts.length === 1) return <span key={i} style={seg.style}>{seg.text}</span>;
    return (
      <span key={i} style={seg.style}>
        {parts.map((part, j) => j % 2 === 1 ? (
          <a key={j} href={part.startsWith('http') ? part : `https://${part}`} target="_blank" rel="noopener noreferrer"
            className="text-sky-400 underline hover:text-emerald-400 transition-colors cursor-pointer"
            onClick={e => e.stopPropagation()}>{part}</a>
        ) : part)}
      </span>
    );
  });

const Prompt = ({ isChat, responsive }: { isChat?: boolean; responsive?: boolean }) =>
  isChat ? (
    <span className="text-purple-400 font-bold shrink-0"><span className="text-purple-500">❯</span> you</span>
  ) : (
    <span className="prompt-ps1 flex items-center gap-1 shrink-0">
      <span className={responsive ? 'hidden sm:inline-flex items-center gap-1' : 'inline-flex items-center gap-1'}>
        <span className="text-emerald-400 font-semibold">{ENV.USER}</span>
        <span className="text-zinc-600">@</span>
        <span className="text-cyan-400">{ENV.HOSTNAME}</span>
        <span className="text-zinc-600">:</span>
        <span className="text-blue-400">~</span>
        <span className="text-zinc-500 text-xs ml-1">git:(<span className="text-orange-400">{ENV.GIT_BRANCH}</span>)</span>
      </span>
      {responsive && <span className="sm:hidden text-emerald-400 font-semibold">~</span>}
      <span className="text-emerald-400 ml-1 font-bold">❯</span>
    </span>
  );

export default function Terminal({ reviews }: { reviews: Review[] }) {
  const router = useRouter();
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<number | null>(null);
  const [nextTabId, setNextTabId] = useState(1);
  const [basePid, setBasePid] = useState(10000);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [acOptions, setAcOptions] = useState<string[]>([]);
  const [acIndex, setAcIndex] = useState(0);
  const [search, setSearch] = useState<{ active: boolean; query: string; results: string[]; index: number }>({ active: false, query: '', results: [], index: 0 });
  const [bellFlash, setBellFlash] = useState(false);
  const [dimensions, setDimensions] = useState({ cols: 120, rows: 40 });
  const [uptime, setUptime] = useState(0);
  const [mem, setMem] = useState<{ used: number; total: number; percent: number | string }>({ used: 0, total: 0, percent: 0 });

  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevChatRef = useRef(false);

  const activeTab = useMemo(() => tabs.find(t => t.id === activeTabId), [tabs, activeTabId]);

  const patchTab = useCallback((update: Partial<Tab> | ((t: Tab) => Partial<Tab>)) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, ...(typeof update === 'function' ? update(t) : update) } : t));
  }, [activeTabId]);

  useEffect(() => {
    const pid = Math.floor(Math.random() * 90000) + 10000;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBasePid(pid);
    setTabs([makeTab(1, pid)]);
    setActiveTabId(1);
    setNextTabId(2);
  }, []);

  const addTab = useCallback(() => {
    setTabs(prev => [...prev, makeTab(nextTabId, basePid + nextTabId)]);
    setActiveTabId(nextTabId);
    setNextTabId(n => n + 1);
  }, [basePid, nextTabId]);

  const closeTab = useCallback((tabId: number) => {
    setTabs(prev => {
      const next = prev.filter(t => t.id !== tabId);
      if (!next.length) {
        setNextTabId(n => n + 1);
        setActiveTabId(nextTabId);
        return [makeTab(nextTabId, basePid + nextTabId)];
      }
      if (tabId === activeTabId) {
        const idx = Math.min(prev.findIndex(t => t.id === tabId), next.length - 1);
        setActiveTabId(next[idx].id);
      }
      return next;
    });
  }, [activeTabId, basePid, nextTabId]);

  useEffect(() => {
    const sampleMem = () => {
      try {
        const pm = (performance as unknown as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
        if (pm && pm.usedJSHeapSize > 0) {
          const used = Math.round(pm.usedJSHeapSize / 1048576);
          const total = Math.round(pm.jsHeapSizeLimit / 1048576);
          setMem({ used, total, percent: ((used / total) * 100).toFixed(1) });
          return;
        }
        const total = ((navigator as unknown as { deviceMemory?: number }).deviceMemory || 8) * 1024;
        setMem(prev => {
          const used = prev.used > 0 ? Math.max(50, prev.used + Math.floor(Math.random() * 10) - 5) : 80 + Math.floor(Math.random() * 40);
          return { used, total, percent: ((used / total) * 100).toFixed(1) };
        });
      } catch {
        setMem({ used: 128, total: 8192, percent: '1.6' });
      }
    };
    sampleMem();
    const id = setInterval(() => { setUptime(u => u + 1); sampleMem(); }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setCursorVisible(v => !v), 530);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    terminalRef.current?.scrollTo({ top: terminalRef.current.scrollHeight, behavior: 'smooth' });
  }, [activeTab?.lines, activeTab?.currentInput]);

  useEffect(() => {
    const inChat = activeTab?.isInChatMode || false;
    const was = prevChatRef.current;
    prevChatRef.current = inChat;
    if (inChat && !was && activeTab && !activeTab.chatHistory.length) {
      const greeting = personality.greeting_messages[Math.floor(Math.random() * personality.greeting_messages.length)];
      patchTab(t => ({
        chatHistory: [{ role: 'assistant', content: greeting }],
        lines: [...t.lines, { type: 'chat-response', content: greeting, id: Date.now() + 1 }],
      }));
    }
  }, [activeTab, patchTab]);

  useEffect(() => {
    const onResize = () => {
      if (!terminalRef.current) return;
      setDimensions({ cols: Math.floor(terminalRef.current.clientWidth / 8.4), rows: Math.floor(terminalRef.current.clientHeight / 21) });
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const triggerBell = useCallback(() => {
    setBellFlash(true);
    setTimeout(() => setBellFlash(false), 100);
  }, []);

  const neofetch = useCallback(() => {
    const host = ['Chrome', 'Firefox', 'Safari'].find(b => navigator.userAgent.includes(b)) || 'Browser';
    return `\n${G}                    'c.          ${R}${B}${ENV.USER}${R}@${B}${ENV.HOSTNAME}${R}
${G}                 ,xNMM.          ${M}────────────────────────${R}
${G}               .OMMMMo           ${BG}OS${R}: Web 3.0 (Portfolio Edition)
${G}               OMMM0,            ${BG}Host${R}: ${host}
${G}     .;loddo:' loolloddol;.     ${BG}Kernel${R}: Next.js 14.2.35
${G}   cKMMMMMMMMMMNWMMMMMMMMMM0:   ${BG}Uptime${R}: ${fmtUptime(uptime)}
${G} .KMMMMMMMMMMMMMMMMMMMMMMMWd.   ${BG}Packages${R}: 42 (npm)
${G} XMMMMMMMMMMMMMMMMMMMMMMMX.     ${BG}Shell${R}: bash 5.2
${G};MMMMMMMMMMMMMMMMMMMMMMMM:      ${BG}Resolution${R}: ${dimensions.cols}x${dimensions.rows}
${G}:MMMMMMMMMMMMMMMMMMMMMMMM:      ${BG}Terminal${R}: ghostty ${ENV.TERM_PROGRAM_VERSION}
${G}.MMMMMMMMMMMMMMMMMMMMMMMMX.     ${BG}CPU${R}: ${navigator.hardwareConcurrency || 8} cores
${G} kMMMMMMMMMMMMMMMMMMMMMMMMWd.   ${BG}GPU${R}: WebGL Renderer
${G} .XMMMMMMMMMMMMMMMMMMMMMMMMMMk  ${BG}Memory${R}: ${mem.used}MB / ${mem.total}MB (${mem.percent}%)
${G}  .XMMMMMMMMMMMMMMMMMMMMMMMMK.
${G}    kMMMMMMMMMMMMMMMMMMMMMMd    \x1b[40m  \x1b[41m  \x1b[42m  \x1b[43m  \x1b[44m  \x1b[45m  \x1b[46m  \x1b[47m  ${R}
${G}     ;KMMMMMMMWXXWMMMMMMMk.     \x1b[100m  \x1b[101m  \x1b[102m  \x1b[103m  \x1b[104m  \x1b[105m  \x1b[106m  \x1b[107m  ${R}
${G}       .cooc,.    .,coo:.\n\n`;
  }, [uptime, dimensions, mem]);

  const runNav = useCallback((cmd: string): TerminalLine | undefined => {
    switch (cmd) {
      case 'about': return { type: 'raw', content: ABOUT_TEXT };
      case 'skills': return { type: 'raw', content: SKILLS_TEXT };
      case 'projects': case 'work': return { type: 'projects', content: PROJECTS_TEXT };
      case 'shortlist': return { type: 'shortlist', content: SHORTLIST_TEXT };
      case 'songs': case 'song': return { type: 'raw', content: SONGS_TEXT };
      case 'movies': case 'movie': return { type: 'raw', content: MOVIES_TEXT };
      case 'books': case 'book': case 'reading': return { type: 'raw', content: BOOKS_TEXT };
      case 'summer': case 'summer26': case 'summer-26': return { type: 'raw', content: SUMMER_TEXT };
      case 'ballparks': case 'ballpark': case 'stadiums': return { type: 'raw', content: BALLPARKS_TEXT };
      case 'socials': case 'contact': case 'links': return { type: 'raw', content: SOCIALS_TEXT };
      case 'resume': case 'cv':
        window.open('/resume.pdf', '_blank');
        return { type: 'raw', content: `\n${G}❯${R} Opening resume...\n` };
      case 'reviews':
        patchTab({ interactiveMode: 'reviews', reviewsState: { ...INIT_REVIEWS } });
        return { type: 'raw', content: renderReviewsTUI(reviews, INIT_REVIEWS) };
    }
  }, [patchTab, reviews]);

  const processCommand = useCallback(async (cmd: string): Promise<TerminalLine | null> => {
    if (!activeTab) return null;
    const args = cmd.trim().split(/\s+/);
    const main = args[0].toLowerCase();

    if (activeTab.isInChatMode) {
      if (['exit', 'quit', '/exit'].includes(cmd.trim().toLowerCase())) {
        patchTab({ isInChatMode: false, chatHistory: [] });
        return { type: 'raw', content: `\n${M}Exited chat mode.${R}\n` };
      }
      const id = Date.now();
      patchTab(t => ({ isTyping: true, lines: [...t.lines, { type: 'chat-streaming', content: '', id }] }));
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: cmd, history: activeTab.chatHistory }),
        });
        if (!res.ok) throw new Error('Failed');
        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let full = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          for (const line of decoder.decode(value, { stream: true }).split('\n')) {
            if (!line.startsWith('data: ') || line.slice(6) === '[DONE]') continue;
            try {
              const { text } = JSON.parse(line.slice(6));
              if (text) {
                full += text;
                patchTab(t => ({ lines: t.lines.map(l => l.id === id ? { ...l, content: full } : l) }));
              }
            } catch {}
          }
        }
        patchTab(t => ({
          isTyping: false,
          chatHistory: [...t.chatHistory, { role: 'user', content: cmd }, { role: 'assistant', content: full }],
          lines: t.lines.map(l => l.id === id ? { type: 'chat-response', content: full } : l),
        }));
        return null;
      } catch {
        patchTab(t => ({ isTyping: false, lines: t.lines.filter(l => l.id !== id) }));
        return { type: 'error', content: '\x1b[31mError:\x1b[0m Failed to connect.' };
      }
    }

    const nav = runNav(main);
    if (nav) return nav;

    switch (main) {
      case 'help': case '?': case 'man': return { type: 'raw', content: HELP_TEXT };
      case 'clear': case 'cls': patchTab({ lines: [] }); return null;
      case 'chat':
        patchTab({ isInChatMode: true, chatHistory: [] });
        return { type: 'raw', content: `\n${BG}┌──────────────────────────────────────────────────────────────────┐\n│  CHAT WITH AADIT                                                 │\n└──────────────────────────────────────────────────────────────────┘${R}\n\n  Type ${G}exit${R} to leave.\n\n` };
      case 'ls': {
        const p = args[1] || ENV.PWD;
        const dir = FS[p] || FS['/home/aadit'];
        return {
          type: 'raw',
          content: `\n${dir.map(f => f.endsWith('/') ? `\x1b[1;38;5;81m${f}${R}` : f.startsWith('.') ? `${M}${f}${R}` : f.endsWith('.txt') ? `\x1b[38;5;250m${f}${R}` : f.endsWith('.pdf') ? `\x1b[38;5;208m${f}${R}` : f).join('  ')}\n`,
        };
      }
      case 'pwd': return { type: 'raw', content: `\n${ENV.PWD}\n` };
      case 'cd': {
        const target = args[1]?.toLowerCase();
        if (!target || target === '~' || target === '.') return null;
        return runNav(target) ?? { type: 'error', content: `\n\x1b[31mcd:${R} no such directory: ${target}\n` };
      }
      case 'date': return { type: 'raw', content: `\n${new Date().toString()}\n` };
      case 'whoami': return { type: 'raw', content: `\n${ENV.USER}\n` };
      case 'hostname': return { type: 'raw', content: `\n${ENV.HOSTNAME}\n` };
      case 'env': return { type: 'raw', content: `\n${Object.entries(ENV).map(([k, v]) => `${G}${k}${R}=${v}`).join('\n')}\n` };
      case 'echo': return { type: 'raw', content: `\n${args.slice(1).join(' ').replace(/\$(\w+)/g, (_, n) => ENV[n] || '')}\n` };
      case 'cat': {
        const f = args[1];
        if (!f) return { type: 'error', content: `\n\x1b[31mcat:${R} missing operand\n` };
        const files: Record<string, string> = {
          'about.txt': ABOUT_TEXT, 'skills.txt': SKILLS_TEXT, 'socials.txt': SOCIALS_TEXT,
          '.bashrc': `\n${M}# ~/.bashrc${R}\nexport EDITOR=nvim\nexport TERM=xterm-256color\nalias ll='ls -la'\nalias vim='nvim'\n`,
        };
        return files[f] ? { type: 'raw', content: files[f] } : { type: 'error', content: `\n\x1b[31mcat:${R} ${f}: No such file\n` };
      }
      case 'neofetch': case 'fastfetch': return { type: 'raw', content: neofetch() };
      case 'history': return { type: 'raw', content: `\n${activeTab.commandHistory.map((c, i) => `  ${M}${String(i + 1).padStart(4)}${R}  ${c}`).join('\n') || `  ${M}No history.${R}`}\n` };
      case 'tree': return { type: 'raw', content: `\n\x1b[1;38;5;81m.${R}\n├── \x1b[38;5;250mabout.txt${R}\n├── \x1b[1;38;5;81mprojects/${R}\n├── \x1b[38;5;250mskills.txt${R}\n├── \x1b[38;5;208mresume.pdf${R}\n├── \x1b[38;5;250msocials.txt${R}\n├── \x1b[1;38;5;81m.config/${R}\n└── ${M}.bashrc${R}\n` };
      case 'ps': return { type: 'raw', content: `\n${B}  PID TTY      CMD${R}\n    1 pts/0    bash\n${activeTab.pid} pts/0    aadit.sh\n` };
      case 'top': case 'htop': return { type: 'raw', content: `\n\x1b[1;7m  top - ${new Date().toLocaleTimeString()} up ${fmtUptime(uptime)} ${R}\nTasks: ${tabs.length + 2} total\n%Cpu: ${(Math.random() * 2).toFixed(1)} us\nMiB Mem: ${mem.total} total, ${mem.used} used (${mem.percent}%)\n\n\x1b[1;7m  PID USER   CPU  MEM  CMD ${R}\n${activeTab.pid} aadit  ${(Math.random() * 2).toFixed(1)}%  ${mem.percent}%  aadit.sh\n` };
      case 'sudo': return { type: 'raw', content: `\n\x1b[31m[sudo]${R} Sorry, ${ENV.USER} is not in sudoers.\n` };
      case 'exit': case 'quit': return { type: 'raw', content: `\n${M}Use ⌘W to close tab.${R}\n` };
      case '': return null;
      default: return { type: 'error', content: `\n\x1b[31mbash:${R} command not found: ${main}\n` };
    }
  }, [activeTab, patchTab, runNav, neofetch, uptime, tabs.length, mem]);

  const handleSubmit = useCallback(async () => {
    if (!activeTab || activeTab.isTyping) return;
    const cmd = activeTab.currentInput;
    setAcOptions([]);
    patchTab(t => ({
      lines: [...t.lines, { type: 'input', content: cmd, isChat: t.isInChatMode }],
      commandHistory: cmd.trim() ? [...t.commandHistory, cmd] : t.commandHistory,
      historyIndex: -1, currentInput: '', cursorPosition: 0,
    }));
    const result = await processCommand(cmd);
    if (result) patchTab(t => ({ lines: [...t.lines, result] }));
  }, [activeTab, patchTab, processCommand]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!activeTab) return;
    const { currentInput: inp, cursorPosition: pos } = activeTab;

    const deleteWordLeft = () => {
      const before = inp.slice(0, pos);
      const cut = before.trimEnd().lastIndexOf(' ');
      const nb = cut === -1 ? '' : before.slice(0, cut + 1);
      patchTab({ currentInput: nb + inp.slice(pos), cursorPosition: nb.length });
    };

    if (e.metaKey) {
      if (e.key === 't') { e.preventDefault(); return addTab(); }
      if (e.key === 'w') { e.preventDefault(); if (activeTabId !== null) closeTab(activeTabId); return; }
      if (e.key >= '1' && e.key <= '9') { e.preventDefault(); const t = tabs[+e.key - 1]; if (t) setActiveTabId(t.id); return; }
      if (e.key === 'Backspace') { e.preventDefault(); return patchTab({ currentInput: '', cursorPosition: 0 }); }
    }
    if (e.altKey) {
      if (e.key === 'Backspace') { e.preventDefault(); return deleteWordLeft(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); const i = inp.slice(0, pos).trimEnd().lastIndexOf(' '); return patchTab({ cursorPosition: i === -1 ? 0 : i + 1 }); }
      if (e.key === 'ArrowRight') { e.preventDefault(); const i = inp.slice(pos).indexOf(' '); return patchTab({ cursorPosition: i === -1 ? inp.length : pos + i + 1 }); }
    }

    if (activeTab.interactiveMode === 'reviews') {
      e.preventDefault();
      const s = activeTab.reviewsState;
      const setRev = (patch: Partial<ReviewsState>) => {
        const next = { ...s, ...patch };
        patchTab(t => ({ reviewsState: next, lines: [...t.lines.slice(0, -1), { type: 'raw', content: renderReviewsTUI(reviews, next) }] }));
      };
      if (s.viewingReview !== null) {
        if (e.key === 'q' || e.key === 'Escape') setRev({ viewingReview: null });
        return;
      }
      const len = filterReviews(reviews, s).length;
      if (e.key === 'ArrowUp' || e.key === 'k') return setRev({ selectedIndex: Math.max(0, s.selectedIndex - 1) });
      if (e.key === 'ArrowDown' || e.key === 'j') return setRev({ selectedIndex: Math.min(len - 1, s.selectedIndex + 1) });
      if (e.key === 'Enter') return setRev({ viewingReview: s.selectedIndex });
      if (e.key === 'f') { const types = ['all', 'movie', 'show']; return setRev({ filterType: types[(types.indexOf(s.filterType) + 1) % 3], selectedIndex: 0 }); }
      if (e.key === 's') {
        const sortBy = s.sortBy === 'date' ? 'rating' : s.sortDir === 'asc' ? 'date' : 'rating';
        const sortDir = s.sortBy === 'date' ? 'desc' : s.sortDir === 'desc' ? 'asc' : 'desc';
        return setRev({ sortBy, sortDir, selectedIndex: 0 });
      }
      if (e.key === 'q' || e.key === 'Escape') patchTab({ interactiveMode: null });
      return;
    }

    if (search.active) {
      const updateSearch = (q: string) => setSearch({
        active: true, query: q, index: 0,
        results: activeTab.commandHistory.filter(c => c.toLowerCase().includes(q.toLowerCase())).reverse(),
      });
      if (e.key === 'Escape') return setSearch({ active: false, query: '', results: [], index: 0 });
      if (e.key === 'Enter') {
        const match = search.results[search.index];
        if (match) patchTab({ currentInput: match, cursorPosition: match.length });
        return setSearch({ active: false, query: '', results: [], index: 0 });
      }
      if (e.key === 'Backspace') return updateSearch(search.query.slice(0, -1));
      if (e.key === 'ArrowUp' || (e.key === 'r' && e.ctrlKey)) return setSearch(s => ({ ...s, index: Math.min(s.index + 1, Math.max(0, s.results.length - 1)) }));
      if (e.key === 'ArrowDown') return setSearch(s => ({ ...s, index: Math.max(s.index - 1, 0) }));
      if (e.key.length === 1) return updateSearch(search.query + e.key);
      return;
    }

    if (e.ctrlKey) {
      const k = e.key.toLowerCase();
      if (k === 'r') { e.preventDefault(); return setSearch({ active: true, query: '', results: [], index: 0 }); }
      if (k === 'c') {
        e.preventDefault(); setAcOptions([]);
        return patchTab(t => ({ isTyping: false, interactiveMode: null, currentInput: '', cursorPosition: 0, lines: [...t.lines, { type: 'input', content: t.currentInput + '^C', isChat: t.isInChatMode }] }));
      }
      if (k === 'l') { e.preventDefault(); return patchTab({ lines: [] }); }
      if (k === 'a') { e.preventDefault(); return patchTab({ cursorPosition: 0 }); }
      if (k === 'e') { e.preventDefault(); return patchTab({ cursorPosition: inp.length }); }
      if (k === 'u') { e.preventDefault(); return patchTab({ currentInput: '', cursorPosition: 0 }); }
      if (k === 'w') { e.preventDefault(); return deleteWordLeft(); }
    }

    if (acOptions.length > 0) {
      if (e.key === 'Tab' || e.key === 'ArrowDown') { e.preventDefault(); return setAcIndex(i => (i + 1) % acOptions.length); }
      if (e.key === 'ArrowUp') { e.preventDefault(); return setAcIndex(i => (i - 1 + acOptions.length) % acOptions.length); }
      if (e.key === 'Enter') { e.preventDefault(); const v = acOptions[acIndex]; patchTab({ currentInput: v, cursorPosition: v.length }); return setAcOptions([]); }
      if (e.key === 'Escape') return setAcOptions([]);
    }

    if (e.key === 'Enter' && !activeTab.isTyping) { e.preventDefault(); handleSubmit(); }
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activeTab.commandHistory.length) {
        const idx = Math.min(activeTab.historyIndex + 1, activeTab.commandHistory.length - 1);
        const cmd = activeTab.commandHistory[activeTab.commandHistory.length - 1 - idx] || '';
        patchTab({ historyIndex: idx, currentInput: cmd, cursorPosition: cmd.length });
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (activeTab.historyIndex > 0) {
        const idx = activeTab.historyIndex - 1;
        const cmd = activeTab.commandHistory[activeTab.commandHistory.length - 1 - idx] || '';
        patchTab({ historyIndex: idx, currentInput: cmd, cursorPosition: cmd.length });
      } else patchTab({ historyIndex: -1, currentInput: '', cursorPosition: 0 });
    } else if (e.key === 'ArrowLeft') { e.preventDefault(); patchTab({ cursorPosition: Math.max(0, pos - 1) }); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); patchTab({ cursorPosition: Math.min(inp.length, pos + 1) }); }
    else if (e.key === 'Home') { e.preventDefault(); patchTab({ cursorPosition: 0 }); }
    else if (e.key === 'End') { e.preventDefault(); patchTab({ cursorPosition: inp.length }); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      if (activeTab.isInChatMode) return;
      const parts = inp.toLowerCase().trim().split(' ');
      const matches = COMMANDS.filter(c => c.startsWith(parts[parts.length - 1]));
      if (!matches.length) return triggerBell();
      if (matches.length === 1) {
        const next = parts.length > 1 ? [...parts.slice(0, -1), matches[0]].join(' ') : matches[0];
        patchTab({ currentInput: next, cursorPosition: next.length });
        setAcOptions([]);
      } else { setAcOptions(matches); setAcIndex(0); }
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      if (pos > 0) patchTab({ currentInput: inp.slice(0, pos - 1) + inp.slice(pos), cursorPosition: pos - 1 });
    } else if (e.key === 'Delete') {
      e.preventDefault();
      if (pos < inp.length) patchTab({ currentInput: inp.slice(0, pos) + inp.slice(pos + 1) });
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      patchTab({ currentInput: inp.slice(0, pos) + e.key + inp.slice(pos), cursorPosition: pos + 1 });
      setAcOptions([]);
    }
  };

  const renderLine = (line: TerminalLine, i: number) => {
    if (line.type === 'input') return (
      <div key={i} className="flex items-center gap-2 py-0.5">
        <Prompt isChat={line.isChat} />
        <span className="text-zinc-100 ml-1">{line.content}</span>
      </div>
    );
    if (line.type === 'chat-response' || line.type === 'chat-streaming') return (
      <div key={i} className="flex items-start gap-2 py-2 pl-2 border-l-2 border-emerald-500/30 my-2">
        <span className="text-emerald-400 font-bold shrink-0"><span className="text-emerald-500">◆</span> aadit</span>
        <span className="text-zinc-300 whitespace-pre-wrap leading-relaxed">
          {line.content}
          {line.type === 'chat-streaming' && <span className="inline-block w-[2px] h-[1em] bg-emerald-400 ml-0.5 align-middle animate-pulse" />}
        </span>
      </div>
    );
    if (line.type === 'projects' || line.type === 'shortlist') {
      const isProj = line.type === 'projects';
      return (
        <div key={i}>
          <pre className="text-zinc-300 whitespace-pre-wrap font-mono leading-relaxed">{renderAnsiText(line.content)}</pre>
          <div className="mt-2 mb-4">
            <button onClick={() => router.push(isProj ? '/projects' : '/shortlist/songs')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-emerald-400 font-mono text-sm transition-all hover:scale-[1.02] active:scale-[0.98]">
              <span className="text-emerald-500">❯</span>
              <span>{isProj ? 'View All Projects' : 'View Full Shortlist'}</span>
              <span className="text-zinc-500">→</span>
            </button>
          </div>
        </div>
      );
    }
    return <pre key={i} className="text-zinc-300 whitespace-pre-wrap font-mono leading-relaxed">{renderAnsiText(line.content)}</pre>;
  };

  if (!activeTab) return null;

  const cursor = (
    <span className={`absolute top-0 bg-emerald-400 text-zinc-950 transition-opacity duration-75 ${cursorVisible ? 'opacity-100' : 'opacity-0'}`}
      style={{ left: `${activeTab.cursorPosition}ch` }}>
      {activeTab.currentInput[activeTab.cursorPosition] || ' '}
    </span>
  );

  return (
    <div
      className={`min-h-screen bg-[#0d0d0f] text-zinc-100 p-2 sm:p-4 lg:p-6 selection:bg-emerald-500/30 ${bellFlash ? 'animate-bell-flash' : ''}`}
      onClick={() => { if (!window.getSelection()?.toString()) inputRef.current?.focus(); }}
      style={{ fontFamily: FONT_FAMILY }}
    >
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.02]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(0,0,0,0.3) 1px, rgba(0,0,0,0.3) 2px)', backgroundSize: '100% 2px' }} />
      <div className="fixed inset-0 pointer-events-none z-40"
        style={{ background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.3) 100%)' }} />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="bg-[#16161a] rounded-t-xl border border-zinc-800/50 border-b-0 shadow-2xl">
          <div className="flex items-center justify-between px-4 py-2.5">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57] shadow-[0_0_6px_rgba(255,95,87,0.5)] cursor-pointer transition-transform hover:scale-110" onClick={() => router.push('/')} />
              <div className="w-3 h-3 rounded-full bg-[#febc2e] shadow-[0_0_6px_rgba(254,188,46,0.5)] cursor-pointer transition-transform hover:scale-110" />
              <div className="w-3 h-3 rounded-full bg-[#28c840] shadow-[0_0_6px_rgba(40,200,64,0.5)] cursor-pointer transition-transform hover:scale-110" />
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-zinc-600 font-medium">{ENV.USER}@{ENV.HOSTNAME}</span>
              <span className="text-zinc-700">—</span>
              <span className="text-zinc-500">{activeTab.interactiveMode || (activeTab.isInChatMode ? 'chat' : 'bash')}</span>
              <span className="text-zinc-700">—</span>
              <span className="text-zinc-600">{dimensions.cols}×{dimensions.rows}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-zinc-600">
              <span className="text-zinc-700">PID {activeTab.pid}</span>
              <span className="text-emerald-500/70">{mem.used}MB</span>
            </div>
          </div>

          <div className="flex items-center px-2 pb-1 gap-1 border-t border-zinc-800/30 overflow-x-auto">
            {tabs.map((tab, idx) => (
              <div key={tab.id} onClick={() => setActiveTabId(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs cursor-pointer shrink-0 ${tab.id === activeTabId ? 'bg-[#0d0d0f] text-zinc-300' : 'bg-transparent text-zinc-600 hover:text-zinc-400'}`}>
                <span className={`w-2 h-2 rounded-full ${tab.id === activeTabId ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-700'}`} />
                <span>{tab.interactiveMode || (tab.isInChatMode ? 'chat' : 'bash')}</span>
                <span className="text-zinc-700 text-[10px]">⌘{idx + 1}</span>
                {tabs.length > 1 && (
                  <span onClick={e => { e.stopPropagation(); closeTab(tab.id); }} className="text-zinc-700 hover:text-zinc-400 ml-1">×</span>
                )}
              </div>
            ))}
            <div onClick={addTab} className="px-2 py-1 text-zinc-700 hover:text-zinc-500 cursor-pointer text-xs shrink-0">+ <span className="text-[10px]">⌘T</span></div>
          </div>
        </div>

        <div ref={terminalRef}
          className="bg-[#0d0d0f] border border-zinc-800/50 border-t-0 rounded-b-xl p-4 sm:p-6 h-[calc(100vh-10rem)] overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent"
          style={{ fontSize: '14px', lineHeight: 1.5 }}>
          <div className="space-y-0.5">{activeTab.lines.map(renderLine)}</div>

          {search.active && (
            <div className="flex items-center gap-2 mt-2 py-2 px-3 bg-zinc-900/50 rounded-lg border border-zinc-800">
              <span className="text-yellow-500">(reverse-i-search)</span>
              <span className="text-zinc-500">`</span>
              <span className="text-zinc-100">{search.query}</span>
              <span className="text-zinc-500">`</span>
              <span className="text-zinc-600">:</span>
              <span className="text-zinc-300">{search.results[search.index] || ''}</span>
            </div>
          )}

          {!search.active && !activeTab.interactiveMode && (
            <div className="flex items-center gap-2 mt-1 py-2 sm:py-0.5">
              <Prompt isChat={activeTab.isInChatMode} responsive />
              <div className="flex-1 relative ml-1 min-h-[24px] flex items-center" onClick={() => inputRef.current?.focus()}>
                {activeTab.currentInput.length === 0 ? (
                  <>
                    {cursor}
                    <span className="text-zinc-500 text-sm sm:text-base">Type <span className="text-emerald-400 font-bold">help</span> to see available commands</span>
                  </>
                ) : (
                  <>
                    <span className="text-zinc-100 whitespace-pre">{activeTab.currentInput.slice(0, activeTab.cursorPosition)}</span>
                    {cursor}
                    <span className="text-zinc-100 whitespace-pre">{activeTab.currentInput.slice(activeTab.cursorPosition + 1)}</span>
                  </>
                )}
                <input ref={inputRef} type="text" className="absolute opacity-0 w-0 h-0" onKeyDown={handleKeyDown} autoFocus autoComplete="off" spellCheck={false} />
              </div>
              <button onClick={handleSubmit} aria-label="Send command"
                className="sm:hidden shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 active:bg-emerald-500/30 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M3.105 2.288a.75.75 0 0 0-.826.95l1.414 4.926A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.897 28.897 0 0 0 15.293-7.155.75.75 0 0 0 0-1.114A28.897 28.897 0 0 0 3.105 2.288Z" />
                </svg>
              </button>
            </div>
          )}

          {activeTab.interactiveMode && (
            <input ref={inputRef} type="text" className="absolute opacity-0 w-0 h-0" onKeyDown={handleKeyDown} autoFocus autoComplete="off" spellCheck={false} />
          )}

          {acOptions.length > 0 && (
            <div className="absolute mt-1 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl overflow-hidden z-50">
              {acOptions.map((opt, i) => (
                <div key={opt} onClick={() => { patchTab({ currentInput: opt, cursorPosition: opt.length }); setAcOptions([]); }}
                  className={`px-4 py-1.5 text-sm cursor-pointer transition-colors ${i === acIndex ? 'bg-emerald-500/20 text-emerald-400' : 'text-zinc-400 hover:bg-zinc-800'}`}>
                  {opt}
                </div>
              ))}
            </div>
          )}

          {activeTab.isTyping && (
            <div className="flex items-center gap-2 mt-3 text-zinc-500">
              <span className="text-emerald-400">◆</span>
              <span className="text-zinc-400">aadit is thinking</span>
              <span className="flex gap-0.5 animate-pulse">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-1.5 bg-[#16161a] border border-zinc-800/50 border-t-0 rounded-b-lg text-xs text-zinc-600">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{activeTab.interactiveMode ? 'INTERACTIVE' : 'INSERT'}</span>
            </span>
            <span>{ENV.PWD}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>utf-8</span>
            <span>{tabs.length} tab{tabs.length > 1 ? 's' : ''}</span>
            <span>{fmtUptime(uptime)}</span>
          </div>
        </div>
      </div>

      <div className="fixed bottom-4 left-0 right-0 text-center sm:hidden pointer-events-none">
        <span className="text-zinc-600 text-xs px-3 py-1.5 bg-zinc-900/80 rounded-full backdrop-blur-xs">
          Tap input to type • Press <span className="text-emerald-500">↵</span> or send button
        </span>
      </div>

      <style jsx global>{`
        @keyframes bell-flash { 0%, 100% { background-color: #0d0d0f; } 50% { background-color: #1a1a1e; } }
        .animate-bell-flash { animation: bell-flash 0.1s ease-in-out; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #27272a; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #3f3f46; }
        ::selection { background: rgba(16, 185, 129, 0.3); }
      `}</style>
    </div>
  );
}
