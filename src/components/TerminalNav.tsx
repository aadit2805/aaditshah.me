"use client";

import Link from 'next/link';

const LINKS = ['projects', 'reviews', 'music'] as const;

export default function TerminalNav({ currentPage }: { currentPage?: string }) {
  return (
    <div className="bg-zinc-950 border-b border-zinc-800 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between font-mono text-sm">
        <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-emerald-400 transition-colors">
          <span className="text-emerald-400">←</span>
          <span>cd ~</span>
        </Link>
        <div className="flex items-center gap-1">
          <span className="text-zinc-600">aadit@dev:</span>
          <span className="text-blue-400">~/{currentPage}</span>
          <span className="text-zinc-600">$</span>
        </div>
        <div className="flex items-center gap-4">
          {LINKS.map(page => (
            <Link key={page} href={`/${page}`} className={`transition-colors ${currentPage === page ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'}`}>
              {page}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
