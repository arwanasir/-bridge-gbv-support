import express from 'express';
import cors from 'cors';
import { config } from './config';
import { ensureSchema, pool } from './db';
import servicesRouter from './routes/services';
import requestsRouter from './routes/requests';
import dashboardRouter from './routes/dashboard';

async function main() {
  await ensureSchema();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false });
    }
  });

  app.use('/api/services', servicesRouter);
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
    console.log(`Quiet Compass API running at http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error('Could not start the server:', err);
  process.exit(1);
});
