"use client";

import dynamic from 'next/dynamic';
import type { Review } from '@/types/content';

// The terminal measures the window, so it only renders in the browser.
const Terminal = dynamic(() => import('../../components/Terminal'), {
  ssr: false,
  loading: () => <div className="min-h-screen bg-zinc-950" />,
});

export default function TerminalLoader({ reviews }: { reviews: Review[] }) {
  return <Terminal reviews={reviews} />;
}
