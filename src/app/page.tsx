import Link from 'next/link';
import MinimalNav from '../components/MinimalNav';
import sitedata from '../../content/site.json';

export const metadata = {
  title: { absolute: 'aadit shah' },
  description: 'building @ mintlify | cs @ texas a&m',
  alternates: { canonical: '/' },
};

const LINK_CLS = 'text-landing-primary hover:text-landing-hover transition-colors underline underline-offset-2 decoration-landing-border hover:decoration-landing-muted';

export default function Home() {
  const socials = Object.values(sitedata.socials).filter(s => s.label !== 'hello');
  return (
    <div className="min-h-screen bg-landing-bg">
      <MinimalNav />
      <main className="max-w-2xl mx-auto px-8 pb-24">
        <p className="font-sans text-landing-secondary mb-16 leading-relaxed">
          Howdy, I&apos;m Aadit! I&apos;m studying Computer Science at Texas A&amp;M and enjoy building things for the web in my free time. I&apos;m currently interning at{' '}
          <a href="https://mintlify.com" target="_blank" rel="noopener noreferrer" className="text-landing-primary hover:text-landing-hover transition-colors underline underline-offset-4 decoration-landing-accent decoration-[1.5px]">Mintlify</a>
          {' '}and I recently won the Capital One Challenge at TAMUhack!
        </p>

        <section className="mb-16 grid grid-cols-[100px_1fr] sm:grid-cols-[120px_1fr] gap-x-8">
          <span className="font-sans text-sm text-landing-muted pt-2">work</span>
          <div>
            {sitedata.work.map((job, i) => (
              <div key={i} className="flex items-baseline justify-between py-2">
                <a href={job.url} target="_blank" rel="noopener noreferrer" className="font-sans font-medium text-landing-primary hover:text-landing-hover transition-colors">{job.company}</a>
                <span className="hidden sm:inline font-sans text-landing-muted text-sm">{job.description}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16 grid grid-cols-[100px_1fr] sm:grid-cols-[120px_1fr] gap-x-8">
          <span className="font-sans text-sm text-landing-muted pt-1">online</span>
          <p className="font-sans text-landing-secondary leading-relaxed">
            Find me on{' '}
            {socials.map((s, i) => (
              <span key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className={LINK_CLS}>{s.label}</a>
                {i < socials.length - 1 ? ', ' : ''}
              </span>
            ))}
            , or say <a href={sitedata.socials.email.url} className={LINK_CLS}>{sitedata.socials.email.label}</a>.
          </p>
        </section>

        <Link href="/terminal" className="inline-flex items-center font-mono text-sm text-landing-muted hover:text-landing-primary transition-colors">
          <span>$ enter terminal</span>
          <span className="ml-1 animate-pulse text-landing-accent">_</span>
        </Link>
      </main>
    </div>
  );
}
