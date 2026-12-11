import Link from 'next/link';
import MinimalNav from '../../components/MinimalNav';
import { getNotes } from '@/lib/content';
import { formatIsoDate } from '@/lib/utils';

const notesdata = getNotes();

export const metadata = {
  title: 'writing',
  description: 'Essays and short pieces by Aadit Shah on software engineering, AI, and the things he is thinking about.',
  alternates: { canonical: '/writing' },
};

export default function Notes() {
  return (
    <div className="min-h-screen bg-landing-bg">
      <MinimalNav currentPage="writing" />
      <main className="max-w-2xl mx-auto px-8 pb-24">
        {notesdata.length === 0 && (
          <p className="font-sans text-sm text-landing-muted py-4">Nothing here yet — first piece is in the oven.</p>
        )}
        <div className="space-y-6">
          {notesdata.map(note => (
            <Link key={note.slug} href={`/writing/${note.slug}`} className="group block py-4 border-b border-dashed border-landing-border hover:border-landing-muted transition-colors">
              <div className="flex items-baseline justify-between gap-4 mb-1">
                <h2 className="font-sans font-semibold text-xl md:text-2xl text-landing-primary group-hover:text-landing-hover transition-colors">{note.title}</h2>
                <span className="font-sans text-sm text-landing-muted shrink-0">{formatIsoDate(note.date, 'short')}</span>
              </div>
              {note.summary && <p className="font-sans text-sm text-landing-secondary leading-relaxed">{note.summary}</p>}
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
