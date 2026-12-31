import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cron from 'node-cron';
import { connectDB } from './config/db.js';
import articlesRouter from './routes/articles.js';
import { refreshAll } from './services/newsService.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean) }));
app.use(express.json());
if (process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  app.use(async (req, res, next) => {
    try {
      await connectDB(process.env.MONGODB_URI);
      next();
    } catch (err) {
      next(err);
    }
  });
}
app.use(morgan('tiny'));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120 }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', articlesRouter);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  const port = process.env.PORT || 5000;

  await connectDB(process.env.MONGODB_URI);

  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });

  const run = () => refreshAll()
    .then(r => console.log('News refreshed', r))
    .catch(console.error);

  run();

  cron.schedule(
    process.env.REFRESH_CRON || '*/15 * * * *',
    run
  );
}

export default app;