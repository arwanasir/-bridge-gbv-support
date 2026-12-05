import express from 'express';
import cors from 'cors';
import { config } from './config';
import { ensureSchema, pool } from './db';
import servicesRouter from './routes/services';
import requestsRouter from './routes/requests';
import dashboardRouter from './routes/dashboard';
import chatRouter from './routes/chat';
import ttsRouter from './routes/tts';
import { rateLimit } from './middleware/rateLimit';

async function main() {
  await ensureSchema();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false });
    }
  });

  const minute = 60_000;
  app.use('/api', rateLimit(300, minute)); // general
  app.post('/api/requests', rateLimit(10, minute, 'requests')); // creating help requests
  app.use('/api/dashboard', rateLimit(120, minute)); // provider screen polls every 5 s

  app.use('/api/chat', rateLimit(30, minute, 'messages'));
  app.use('/api/tts', rateLimit(40, minute, 'speech requests'));

  app.use('/api/services', servicesRouter);
  app.use('/api/chat', chatRouter);
  app.use('/api/tts', ttsRouter);
  app.use('/api/requests', requestsRouter);
  app.use('/api/dashboard', dashboardRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'not found' });
  });

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error(err);
      res.status(500).json({ error: 'server error' });
    }
  );

  app.listen(config.port, () => {
    console.log(`Bloom Cycle API running at http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error('Could not start the server:', err);
  process.exit(1);
});
