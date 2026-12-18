import Link from 'next/link';
import { notFound } from 'next/navigation';
import MinimalNav from '../../../components/MinimalNav';
import { getNotes } from '@/lib/content';
import { formatIsoDate } from '@/lib/utils';

const notesdata = getNotes();

export const generateStaticParams = () => notesdata.map(n => ({ slug: n.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = notesdata.find(n => n.slug === slug);
  return note ? { title: note.title, description: note.summary || `${note.title} — a note by Aadit Shah.`, alternates: { canonical: `/writing/${note.slug}` } } : {};
}

export default async function Note({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = notesdata.find(n => n.slug === slug);
  if (!note) notFound();

  return (
    <div className="min-h-screen bg-landing-bg">
      <MinimalNav currentPage="writing" />
      <main>
        <article className="max-w-2xl mx-auto px-8 pb-24">
          <header className="mb-10">
            <h1 className="font-sans font-semibold text-3xl md:text-4xl text-landing-primary leading-tight md:leading-10 mb-3">
              {note.source ? (
                <a href={note.source} target="_blank" rel="noopener noreferrer" className="text-landing-primary hover:text-landing-hover transition-colors">{note.title}</a>
              ) : note.title}
            </h1>
            <p className="font-sans text-sm text-landing-muted">{formatIsoDate(note.date, 'long')}</p>
          </header>
          <div className="prose-aadit" dangerouslySetInnerHTML={{ __html: note.html }} />
          <footer className="mt-16 pt-8 border-t border-landing-border">
            <Link href="/writing" className="font-sans text-sm text-landing-muted hover:text-landing-primary transition-colors">← all writing</Link>
          </footer>
        </article>
      </main>
    </div>
  );
}
