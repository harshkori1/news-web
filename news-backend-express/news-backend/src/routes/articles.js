
import { Router } from 'express';
import mongoose from 'mongoose';
import Article from '../models/Article.js';
import { CATEGORIES } from '../config/feeds.js';
import { refreshAll } from '../services/newsService.js';
import adminOnly from '../middleware/adminOnly.js';

const router = Router();

router.get('/categories', (_req, res) => res.json(CATEGORIES));

router.get('/articles', async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50);
    const filter = {};

    if (req.query.category) {
      const match = CATEGORIES.find(
        (c) => c.toLowerCase() === String(req.query.category).toLowerCase()
      );
      if (!match) return res.status(400).json({ error: 'Unknown category' });
      filter.category = match;
    }

    if (req.query.q) filter.$text = { $search: String(req.query.q).slice(0, 100) };

    const [data, total] = await Promise.all([
      Article.find(filter).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit),
      Article.countDocuments(filter)
    ]);

    res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (e) {
    next(e);
  }
});

router.get('/articles/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json(article);
  } catch (e) {
    next(e);
  }
});

// Automatic refresh for Vercel Cron
router.get('/cron-refresh', async (req, res, next) => {
  const secret = process.env.CRON_SECRET;

  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    res.json({ ok: true, result: await refreshAll() });
  } catch (e) {
    next(e);
  }
});

// Manual refresh
router.post('/refresh', adminOnly, async (_req, res, next) => {
  try {
    res.json(await refreshAll());
  } catch (e) {
    next(e);
  }
});

export default router;
