import Parser from 'rss-parser';
import Article from '../models/Article.js';
import { FEEDS } from '../config/feeds.js';

const parser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DispatchNewsBot/1.0)' }
});

// Google News titles look like "Headline - Publisher".
function splitTitle(raw = '') {
  const i = raw.lastIndexOf(' - ');
  return i > 0
    ? { title: raw.slice(0, i).trim(), source: raw.slice(i + 3).trim() }
    : { title: raw.trim(), source: 'Google News' };
}

const clean = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export async function ingestFeed({ category, url }) {
  const feed = await parser.parseURL(url);
  const ops = [];
  for (const item of feed.items) {
    if (!item.title || !item.link) continue;
    const { title, source } = splitTitle(item.title);
    // Google's description just repeats the headline, so only keep it if it adds text.
    const text = clean(item.contentSnippet || item.content || '');
    const summary = text && !text.startsWith(title) ? text : '';
    ops.push({
      updateOne: {
        filter: { guid: item.guid || item.link },
        update: {
          $setOnInsert: {
            guid: item.guid || item.link,
            title,
            summary,
            link: item.link,
            source,
            category,
            publishedAt: item.isoDate ? new Date(item.isoDate) : new Date()
          }
        },
        upsert: true
      }
    });
  }
  if (!ops.length) return { category, fetched: 0, added: 0 };
  const res = await Article.bulkWrite(ops, { ordered: false });
  return { category, fetched: ops.length, added: res.upsertedCount };
}

// One failing feed never blocks the others.
export async function refreshAll() {
  const settled = await Promise.allSettled(FEEDS.map(ingestFeed));
  return settled.map((r, i) =>
    r.status === 'fulfilled'
      ? r.value
      : { category: FEEDS[i].category, error: r.reason?.message || 'failed' }
  );
}
