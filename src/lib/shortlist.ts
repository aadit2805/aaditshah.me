export const SHORTLIST_TABS = ['songs', 'movies', /* 'books', 'summer-26', */ 'ballparks'] as const;
export type ShortlistTab = (typeof SHORTLIST_TABS)[number];
