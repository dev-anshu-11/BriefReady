import express from 'express';
import { getDb } from '../server/db.ts';
import { ensureDemoWorkspace } from '../server/seed.ts';
import { apiRouter } from '../server/routes/api.ts';

// Initialize SQLite in /tmp on Vercel (ephemeral per warm instance; client also saves to localStorage)
getDb();
ensureDemoWorkspace();

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use('/api', apiRouter);

export default app;
