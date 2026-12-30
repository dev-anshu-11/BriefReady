import express from 'express';
import { getDb } from '../server/db.ts';
import { ensureDemoWorkspace } from '../server/seed.ts';
import { apiRouter } from '../server/routes/api.ts';

// Initialize SQLite in /tmp on Vercel (ephemeral per warm instance; client also saves to localStorage)
getDb();
ensureDemoWorkspace();

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.json({ limit: '2mb' }));
app.use('/api', apiRouter);

export default app;
