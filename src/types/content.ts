// Shared shapes for the JSON content under /content and the markdown loaded by src/lib/content.ts.

export type Note = {
  slug: string;
  title: string;
  summary?: string;
  date: string;
  source?: string;
  html: string;
};

export type Review = {
  id: number;
  title: string;
  artist: string;
  type: string;
  rating: number;
  reviewDate: string;
  review: string;
};

export type Park = {
  id: string | number;
  name: string;
  team: string;
  city: string;
  date?: string;
  photos?: string[];
};
