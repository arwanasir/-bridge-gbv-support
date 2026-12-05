import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config';

// Spoken Amharic and Afaan Oromoo. Phones and browsers often have no voice for these
// languages, so this forwards text to a speech service that runs on our own machine
// (tts/server.py, Meta MMS models). The text is not sent to any outside company,
// stored, or logged.

const router = Router();
const body = z.object({ lang: z.enum(['am', 'om']), text: z.string().min(1).max(700) });

async function reachable(): Promise<string[]> {
  try {
    const r = await fetch(`${config.ttsUrl}/health`, { signal: AbortSignal.timeout(1500) });
    if (!r.ok) return [];
    const j = (await r.json()) as { langs?: string[] };
    return j.langs ?? [];
  } catch {
    return [];
  }
}

router.get('/status', async (_req, res) => {
  res.json({ langs: await reachable() });
});

router.post('/', async (req, res) => {
  const parsed = body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid speech request' });
  try {
    const r = await fetch(`${config.ttsUrl}/speak`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
      signal: AbortSignal.timeout(60_000),
    });
    if (!r.ok) return res.status(502).json({ error: 'speech service failed' });
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'no-store');
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.status(503).json({ error: 'speech service not running' });
  }
});

export default router;
