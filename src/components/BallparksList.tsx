"use client";

import { useState } from 'react';
import PhotoLightbox, { PhotoGrid, RowChevron, stepLightbox, type LightboxState } from './PhotoLightbox';
import type { Park } from '@/types/content';

export default function BallparksList({ parks }: { parks: Park[] }) {
  const [openId, setOpenId] = useState<Park['id'] | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const teamsSeen = new Set(parks.map(p => p.team)).size;

  return (
    <div className="space-y-1">
      {parks.map((park, i) => {
        const hasPhotos = !!park.photos?.length;
        const isOpen = openId === park.id;
        const inner = (
          <>
            <div className="flex items-baseline gap-4 min-w-0">
              <span className="font-mono text-sm text-landing-muted shrink-0 tabular-nums">{i + 1}</span>
              <span className={`font-sans font-medium text-landing-primary shrink-0 ${hasPhotos ? 'group-hover:text-landing-hover transition-colors' : ''}`}>{park.name}</span>
              <span className="hidden sm:inline font-sans text-landing-muted text-sm truncate">{park.team} · {park.city}</span>
            </div>
            <span className="flex items-center gap-2 shrink-0 ml-4">
              {park.date && <span className="font-mono text-sm text-landing-muted">{park.date}</span>}
              {hasPhotos && <RowChevron open={isOpen} />}
            </span>
          </>
        );

        return (
          <div key={park.id}>
            {hasPhotos ? (
              <button type="button" onClick={() => setOpenId(isOpen ? null : park.id)} aria-expanded={isOpen}
                className="group flex w-full items-baseline justify-between py-2 text-left cursor-pointer border-b border-dashed border-landing-border hover:border-landing-muted transition-colors">
                {inner}
              </button>
            ) : (
              <div className="flex items-baseline justify-between py-2 border-b border-dashed border-landing-border">{inner}</div>
            )}
            {hasPhotos && isOpen && (
              <PhotoGrid photos={park.photos!} label={`${park.name} — ${park.date || 'visit'}`} onSelect={setLightbox} />
            )}
          </div>
        );
      })}
      <p className="font-sans text-xs text-landing-muted pt-3">{parks.length} ballparks · {teamsSeen} of 30 MLB teams</p>
      <PhotoLightbox state={lightbox} onClose={() => setLightbox(null)} onStep={stepLightbox(setLightbox)} />
    </div>
  );
}
