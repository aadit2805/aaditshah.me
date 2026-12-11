"use client";

import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

export type LightboxState = { photos: string[]; index: number; label: string };

const BLUR_DATA_URL =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNlM2RjY2IiLz48L3N2Zz4=';

const BTN =
  'absolute flex items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white/70';

export const stepLightbox = (set: React.Dispatch<React.SetStateAction<LightboxState | null>>) => (delta: number) =>
  set(lb => (lb ? { ...lb, index: (lb.index + delta + lb.photos.length) % lb.photos.length } : lb));

export const RowChevron = ({ open, className = '' }: { open: boolean; className?: string }) => (
  <ChevronRight aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 text-landing-muted transition-transform ${open ? 'rotate-90' : ''} ${className}`} />
);

export function PhotoGrid({
  photos,
  label,
  className = '',
  onSelect,
}: {
  photos: string[];
  label: string;
  className?: string;
  onSelect: (state: LightboxState) => void;
}) {
  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2 pb-4 pt-1 ${className}`}>
      {photos.map((src, idx) => {
        const alt = `${label} (${idx + 1})`;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect({ photos, index: idx, label })}
            aria-label={`View photo: ${alt}`}
            className="relative block aspect-square overflow-hidden rounded-md bg-landing-muted/10 hover-lift cursor-zoom-in"
          >
            <Image src={src} alt={alt} fill sizes="(max-width: 640px) 50vw, 33vw" quality={70} placeholder="blur" blurDataURL={BLUR_DATA_URL} className="object-cover" />
          </button>
        );
      })}
    </div>
  );
}

export default function PhotoLightbox({
  state,
  onClose,
  onStep,
}: {
  state: LightboxState | null;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  const total = state?.photos.length ?? 0;
  const alt = state ? `${state.label} (${state.index + 1})` : '';
  return (
    <Dialog open={!!state} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent
        onKeyDown={e => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); onStep(-1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); onStep(1); }
        }}
        className="fixed inset-0 z-50 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 items-center justify-center gap-0 rounded-none border-0 bg-transparent p-0 shadow-none [&>button]:hidden"
      >
        {state && (
          <div className="relative flex h-full w-full items-center justify-center" onClick={onClose}>
            <DialogTitle className="sr-only">{alt}</DialogTitle>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={state.photos[state.index]} src={state.photos[state.index]} alt={alt} onClick={e => e.stopPropagation()} className="max-h-[92dvh] max-w-[94vw] select-none rounded-lg object-contain" />
            <button type="button" onClick={e => { e.stopPropagation(); onClose(); }} aria-label="Close" className={`${BTN} right-3 top-3 h-10 w-10 sm:right-5 sm:top-5`}>
              <X className="h-5 w-5" />
            </button>
            {total > 1 && (
              <>
                <button type="button" onClick={e => { e.stopPropagation(); onStep(-1); }} aria-label="Previous photo" className={`${BTN} left-2 top-1/2 h-11 w-11 -translate-y-1/2 sm:left-4`}>
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" onClick={e => { e.stopPropagation(); onStep(1); }} aria-label="Next photo" className={`${BTN} right-2 top-1/2 h-11 w-11 -translate-y-1/2 sm:right-4`}>
                  <ChevronRight className="h-6 w-6" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 font-mono text-xs text-white backdrop-blur-xs">
                  {state.index + 1} / {total}
                </div>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
