// Google News RSS, edition: India (English). No API key needed.
const BASE = 'https://news.google.com/rss';
const EDITION = 'hl=en-IN&gl=IN&ceid=IN:en';
const topic = (t) => `${BASE}/headlines/section/topic/${t}?${EDITION}`;

export const FEEDS = [
  { category: 'India', url: topic('NATION') },
  { category: 'World', url: topic('WORLD') },
  { category: 'Business', url: topic('BUSINESS') },
  { category: 'Technology', url: topic('TECHNOLOGY') },
  { category: 'Science', url: topic('SCIENCE') },
  { category: 'Sports', url: topic('SPORTS') },
  { category: 'Culture', url: topic('ENTERTAINMENT') }
];

export const CATEGORIES = FEEDS.map((f) => f.category);

// Any topic search, e.g. searchFeed('cricket')
export const searchFeed = (q) => `${BASE}/search?q=${encodeURIComponent(q)}&${EDITION}`;
