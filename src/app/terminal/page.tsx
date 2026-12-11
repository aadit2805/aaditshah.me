import { getReviews } from '@/lib/content';
import TerminalLoader from './TerminalLoader';

export default function TerminalPage() {
  return <TerminalLoader reviews={getReviews()} />;
}
