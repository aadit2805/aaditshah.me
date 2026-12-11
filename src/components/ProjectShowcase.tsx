"use client";

import projdata from '../../content/projects.json';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

export default function ProjectShowcase() {
  return (
    <div className="max-w-2xl mx-auto px-8 pb-24">
      <div className="space-y-4">
        {projdata.map(p => {
          const year = p.date.split('-')[0];
          const links = [p.live && ['live', p.live], p.github && ['github', p.github]].filter(Boolean) as [string, string][];
          return (
            <HoverCard key={p.id} openDelay={120} closeDelay={80}>
              <HoverCardTrigger asChild>
                <a
                  href={p.live || p.github || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-baseline justify-between py-2 border-b border-dashed border-landing-border hover:border-landing-muted transition-colors"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-sans font-medium text-landing-primary group-hover:text-landing-hover transition-colors shrink-0">{p.title}</span>
                    <span className="hidden sm:inline font-sans text-landing-muted text-sm truncate">{p.tagline}</span>
                  </div>
                  <span className="font-mono text-sm text-landing-muted shrink-0 ml-4">{year}</span>
                </a>
              </HoverCardTrigger>
              <HoverCardContent align="start" className="w-64 p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-sans text-sm font-semibold text-landing-primary">{p.title}</h3>
                  <span className="font-mono text-[11px] text-landing-muted shrink-0">{year}</span>
                </div>
                <p className="mt-1 font-sans text-[13px] text-landing-secondary leading-snug">{p.description}</p>
                {p.technologies?.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {p.technologies.map(tech => (
                      <span key={tech} className="rounded-full border border-landing-border bg-landing-muted/5 px-1.5 py-0.5 font-mono text-[10px] text-landing-muted">{tech}</span>
                    ))}
                  </div>
                )}
                {links.length > 0 && (
                  <div className="mt-2.5 flex items-center gap-4 border-t border-dashed border-landing-border pt-2">
                    {links.map(([label, href]) => (
                      <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-landing-muted hover:text-landing-hover transition-colors">
                        {label} ↗
                      </a>
                    ))}
                  </div>
                )}
              </HoverCardContent>
            </HoverCard>
          );
        })}
      </div>
      {projdata.length === 0 && <p className="font-sans text-landing-muted">No projects yet.</p>}
    </div>
  );
}
