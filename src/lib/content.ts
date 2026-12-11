// Reads the markdown under content/reviews and content/writing at build (or request) time.
// Server-only: it uses the filesystem, so client components get this data as props.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import type { Note, Review } from '@/types/content';

const CONTENT_DIR = path.join(process.cwd(), 'content');

// Every .md file in a content folder except templates (`_*.md`) and the README.
function readMarkdown(folder: string) {
  const dir = path.join(CONTENT_DIR, folder);
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md') && !file.startsWith('_') && file.toLowerCase() !== 'readme.md')
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf-8'));
      return { file, data, body: content.trim() };
    });
}

let reviews: Review[] | undefined;
let notes: Note[] | undefined;

export function getReviews(): Review[] {
  reviews ??= readMarkdown('reviews')
    .map(({ data, body }) => ({
      id: Number(data.id),
      title: String(data.title),
      artist: String(data.artist),
      type: String(data.type),
      rating: Number(data.rating),
      reviewDate: String(data.reviewDate),
      review: body,
    }))
    .sort((a, b) => a.id - b.id);
  return reviews;
}

// Newest first.
export function getNotes(): Note[] {
  notes ??= readMarkdown('writing')
    .map(({ file, data, body }) => ({
      slug: data.slug ? String(data.slug) : file.replace(/\.md$/, ''),
      title: data.title ? String(data.title) : file,
      date: data.date ? String(data.date) : '',
      summary: data.summary ? String(data.summary) : '',
      source: data.source ? String(data.source) : '',
      html: marked.parse(body, { async: false }),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
  return notes;
}
