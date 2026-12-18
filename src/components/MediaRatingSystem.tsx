"use client";

import { useState } from 'react';
import type { Review } from '@/types/content';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const SORT_LABELS = { date: ['newest first', 'oldest first'], rating: ['highest first', 'lowest first'] } as const;

export default function MediaRatingSystem({ reviews }: { reviews: Review[] }) {
  const [sort, setSort] = useState<{ key: 'date' | 'rating'; dir: 'desc' | 'asc' }>({ key: 'date', dir: 'desc' });
  const [selected, setSelected] = useState<Review | null>(null);

  const toggleSort = (key: 'date' | 'rating') =>
    setSort(prev => ({ key, dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc' }));

  const sorted = [...reviews].sort((a, b) => {
    const diff = sort.key === 'rating'
      ? b.rating - a.rating
      : new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime();
    return sort.dir === 'desc' ? diff : -diff;
  });

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

  return (
    <div className="max-w-2xl mx-auto px-8 pb-24">
      <div className="flex gap-4 mb-8">
        {(['date', 'rating'] as const).map(key => {
          const active = sort.key === key;
          return (
            <button
              key={key}
              onClick={() => toggleSort(key)}
              aria-pressed={active}
              aria-label={`Sort by ${key}${active ? `, ${SORT_LABELS[key][sort.dir === 'desc' ? 0 : 1]}` : ''}`}
              className={`font-sans text-sm transition-colors ${active ? 'text-landing-primary font-medium' : 'text-landing-muted hover:text-landing-hover'}`}
            >
              {key} {active && <span aria-hidden="true" className="text-landing-accent">{sort.dir === 'desc' ? '\u2193' : '\u2191'}</span>}
            </button>
          );
        })}
      </div>

      <div>
        {sorted.map(item => (
          <button
            key={item.id}
            onClick={() => setSelected(item)}
            className="group w-full flex items-baseline justify-between py-2 border-b border-dashed border-landing-border hover:border-landing-muted transition-colors text-left"
          >
            <div className="flex items-baseline gap-4 min-w-0">
              <span className="font-sans font-medium text-landing-primary group-hover:text-landing-hover transition-colors shrink-0">{item.title}</span>
              <span className="hidden sm:inline font-sans text-landing-muted text-sm truncate">{item.artist}</span>
            </div>
            <span className="font-mono text-sm text-landing-muted shrink-0 ml-4">{item.rating}/10</span>
          </button>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-landing-bg border-landing-border max-w-lg max-h-[85vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-sans text-xl font-bold text-landing-primary pr-8">{selected.title}</DialogTitle>
                <DialogDescription asChild>
                  <div className="flex items-center gap-3 text-sm text-landing-muted font-sans pt-1">
                    <span>{selected.artist}</span>
                    <span className="w-1 h-1 rounded-full bg-landing-muted/40" />
                    <span>{formatDate(selected.reviewDate)}</span>
                    <span className="w-1 h-1 rounded-full bg-landing-muted/40" />
                    <span className="font-medium text-landing-secondary">{selected.rating}/10</span>
                  </div>
                </DialogDescription>
              </DialogHeader>
              <div className="pt-4 border-t border-dashed border-landing-border">
                <p className={`font-sans text-sm ${selected.review ? 'text-landing-secondary leading-relaxed' : 'text-landing-muted italic'}`}>
                  {selected.review || 'No review written yet.'}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
