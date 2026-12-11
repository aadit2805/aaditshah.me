import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import type { Note, Review } from '@/types/content';

const CONTENT_DIR = path.join(process.cwd(), 'content');

const readMarkdown = (folder: string) => {
  const dir = path.join(CONTENT_DIR, folder);
  return fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.md') && !f.startsWith('_') && f.toLowerCase() !== 'readme.md')
    .map(file => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf-8'));
      return { file, data, body: content.trim() };
    });
};

let reviews: Review[] | undefined;
let notes: Note[] | undefined;

export const getReviews = (): Review[] =>
  (reviews ??= readMarkdown('reviews')
    .map(({ data: d, body }) => ({
      id: Number(d.id), title: String(d.title), artist: String(d.artist), type: String(d.type),
      rating: Number(d.rating), reviewDate: String(d.reviewDate), review: body,
    }))
    .sort((a, b) => a.id - b.id));

export const getNotes = (): Note[] =>
  (notes ??= readMarkdown('writing')
    .map(({ file, data: d, body }) => ({
      slug: d.slug ? String(d.slug) : file.replace(/\.md$/, ''),
      title: d.title ? String(d.title) : file,
      date: d.date ? String(d.date) : '',
      summary: d.summary ? String(d.summary) : '',
      source: d.source ? String(d.source) : '',
      html: marked.parse(body, { async: false }),
    }))
    .sort((a, b) => b.date.localeCompare(a.date)));
