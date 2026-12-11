import type { ReactNode } from 'react';

export const metadata = {
  title: 'terminal',
  description: 'Chat with an AI version of Aadit Shah. Ask about his projects, work, opinions, or anything else.',
  alternates: { canonical: '/terminal' },
};

export default function TerminalLayout({ children }: { children: ReactNode }) {
  return children;
}
