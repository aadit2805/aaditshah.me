"use client";

import dynamic from 'next/dynamic';
import type { Review } from '@/types/content';

const Terminal = dynamic(() => import('../../components/Terminal'), {
  ssr: false,
  loading: () => <div className="min-h-screen bg-zinc-950" />,
});

export default function TerminalLoader({ reviews }: { reviews: Review[] }) {
  return <Terminal reviews={reviews} />;
}
