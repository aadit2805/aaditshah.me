"use client";

import { useState } from 'react';
import { Check } from 'lucide-react';
import PhotoLightbox, { PhotoGrid, RowChevron, stepLightbox, type LightboxState } from './PhotoLightbox';

type Child = { id: number; text: string; done?: boolean; photos?: string[] };
export type SummerItem = Child & { children?: Child[] };

export default function SummerList({ items }: { items: SummerItem[] }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const renderEntry = (entry: Child, done: boolean | undefined, child = false) => {
    const hasPhotos = !!entry.photos?.length;
    const isOpen = openId === entry.id;
    const row = (
      <div className={`flex items-center ${child ? 'gap-2.5 py-1.5' : 'gap-3 py-2 border-b border-dashed border-landing-border'}`}>
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center border ${
            child
              ? `h-3.5 w-3.5 ${done ? 'border-landing-muted bg-landing-muted/10 text-landing-muted' : 'border-landing-muted/60'}`
              : `h-5 w-5 ${done ? 'border-landing-secondary bg-landing-muted/10 text-landing-secondary' : 'border-landing-muted'}`
          }`}
        >
          {done && <Check className={child ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} strokeWidth={2.5} />}
        </span>
        <span className={`font-sans ${child ? 'text-sm' : 'font-medium'} ${done ? 'text-landing-muted line-through' : child ? 'text-landing-secondary' : 'text-landing-primary'}`}>
          {entry.text}
        </span>
        {hasPhotos && <RowChevron open={isOpen} className="ml-auto" />}
      </div>
    );

    return (
      <>
        {hasPhotos ? (
          <button type="button" onClick={() => setOpenId(isOpen ? null : entry.id)} aria-expanded={isOpen} className="group block w-full text-left">
            {row}
          </button>
        ) : row}
        {hasPhotos && isOpen && <PhotoGrid photos={entry.photos!} label={entry.text} className="pl-8" onSelect={setLightbox} />}
      </>
    );
  };

  return (
    <div className="space-y-1">
      {items.map(item => {
        const hasChildren = !!item.children?.length;
        const done = hasChildren ? item.children!.every(c => c.done) : item.done;
        return (
          <div key={item.id}>
            {renderEntry(item, done)}
            {hasChildren && (
              <div className="pl-8">
                {item.children!.map(c => <div key={c.id}>{renderEntry(c, c.done, true)}</div>)}
              </div>
            )}
          </div>
        );
      })}
      <PhotoLightbox state={lightbox} onClose={() => setLightbox(null)} onStep={stepLightbox(setLightbox)} />
    </div>
  );
}
