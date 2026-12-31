import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import MinimalNav from '../../../components/MinimalNav';
import BallparksList from '../../../components/BallparksList';
import SummerList from '../../../components/SummerList';
import songdata from '../../../../content/shortlist/songs.json';
import moviedata from '../../../../content/shortlist/movies.json';
import summerdata from '../../../../content/shortlist/summer.json';
import booksdata from '../../../../content/shortlist/books.json';
import ballparkdata from '../../../../content/shortlist/ballparks.json';
import { SHORTLIST_TABS, type ShortlistTab } from '@/lib/shortlist';

const TAB_META: Record<ShortlistTab, { label: string; description: string }> = {
  songs: { label: 'songs', description: 'A monthly log of Aadit Shah’s favorite song discoveries and revisits.' },
  movies: { label: 'movies', description: 'A monthly log of Aadit Shah’s favorite film discoveries and revisits.' },
  // books: { label: 'books', description: 'Books Aadit Shah is reading and planning to read.' },
  // 'summer-26': { label: 'summer 26', description: 'Aadit Shah’s summer 2026 list — things to do, places to eat, trips to take.' },
  ballparks: { label: 'ballparks', description: 'MLB ballparks Aadit Shah has been to.' },
};

export const dynamicParams = false;
export const generateStaticParams = () => SHORTLIST_TABS.map(tab => ({ tab }));

export async function generateMetadata({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  const meta = TAB_META[tab as ShortlistTab];
  return meta ? { title: meta.label, description: meta.description, alternates: { canonical: `/shortlist/${tab}` } } : {};
}

function MonthlyList({ items }: { items: { id: number; href: string; title: string; subtitle: string; date: string }[] }) {
  return (
    <div className="space-y-4">
      {items.map(item => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-baseline justify-between py-2 border-b border-dashed border-landing-border hover:border-landing-muted transition-colors"
        >
          <div className="flex items-baseline gap-4 min-w-0">
            <span className="font-sans font-medium text-landing-primary group-hover:text-landing-hover transition-colors shrink-0">{item.title}</span>
            <span className="hidden sm:inline font-sans text-landing-muted text-sm truncate">{item.subtitle}</span>
          </div>
          <span className="font-mono text-sm text-landing-muted shrink-0 ml-4">{item.date}</span>
        </a>
      ))}
    </div>
  );
}

export default async function ShortlistTab({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  if (!(SHORTLIST_TABS as readonly string[]).includes(tab)) notFound();

  return (
    <div className="min-h-screen bg-landing-bg">
      <MinimalNav currentPage="shortlist" />
      <main>
        <div className="max-w-2xl mx-auto px-8 pb-24">
          <div className="flex flex-wrap gap-x-5 gap-y-2 mb-6">
            {SHORTLIST_TABS.map(key => (
              <Link
                key={key}
                href={`/shortlist/${key}`}
                className={`font-sans text-sm transition-colors ${tab === key ? 'text-landing-primary underline decoration-landing-accent decoration-[1.5px] underline-offset-[5px]' : 'text-landing-muted hover:text-landing-secondary'}`}
              >
                {TAB_META[key].label}
              </Link>
            ))}
          </div>

          {tab === 'songs' && (
            <MonthlyList items={[...songdata].reverse().map(s => ({ id: s.id, href: s.spotify, title: s.title, subtitle: s.artist, date: `${s.month} ${s.year}` }))} />
          )}

          {tab === 'movies' && (
            <MonthlyList items={[...moviedata].reverse().map(m => ({ id: m.id, href: m.imdb, title: m.title, subtitle: `${m.star} / ${m.director}`, date: `${m.month} ${m.year}` }))} />
          )}

          {tab === 'summer-26' && <SummerList items={summerdata} />}

          {tab === 'books' && (
            <div className="space-y-1">
              {booksdata.length === 0 && (
                <p className="font-sans text-sm text-landing-muted py-4">Nothing on the shelf yet — check back soon.</p>
              )}
              {booksdata.map(book => (
                <div key={book.id} className="flex items-baseline gap-3 py-2 border-b border-dashed border-landing-border">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center border self-center ${
                      book.done ? 'border-landing-secondary bg-landing-muted/10 text-landing-secondary' : 'border-landing-muted'
                    }`}
                  >
                    {book.done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                  </span>
                  <span className={`font-sans font-medium ${book.done ? 'text-landing-muted line-through' : 'text-landing-primary'}`}>{book.title}</span>
                  {book.author && <span className="font-sans text-landing-muted text-sm">{book.author}</span>}
                </div>
              ))}
            </div>
          )}

          {tab === 'ballparks' && <BallparksList parks={ballparkdata} />}

          {(tab === 'songs' || tab === 'movies') && (
            <p className="font-sans text-xs text-landing-muted mt-10">
              *not necessarily released that month, just my favorite discovery/revisit at the time
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
