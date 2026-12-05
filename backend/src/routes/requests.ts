import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { NEEDS } from '../types';

const router = Router();

const createSchema = z
  .object({
    needs: z.array(z.enum(NEEDS)).min(1),
    urgency: z.enum(['normal', 'urgent']).default('normal'),
    serviceId: z.string().nullish(),
    contactMethod: z.enum(['sms', 'call', 'none']).default('none'),
    contactTime: z.enum(['morning', 'afternoon', 'evening']).nullish(),
    phone: z.string().max(30).default(''),
    consent: z.literal(true),
  })
  .refine((d) => d.contactMethod === 'none' || d.phone.trim().length >= 7, {
    message: 'a phone number is needed for sms or call',
    path: ['phone'],
  });

function makeCode(): string {
  return 'QC-' + Math.floor(1000 + Math.random() * 9000);
}

// POST /api/requests -> creates an anonymous request and returns its code
router.post('/', async (req, res, next) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'invalid request',
      details: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    });
    return;
  }
  const d = parsed.data;
  const phone = d.contactMethod === 'none' ? '' : d.phone.trim();

  let client;
  try {
    client = await pool.connect();
    for (let attempt = 0; attempt < 10; attempt++) {
      const code = makeCode();
      try {
        await client.query('BEGIN');
        await client.query(
          `INSERT INTO requests
             (code, needs, urgency, service_id, contact_method, contact_time, phone)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [code, d.needs, d.urgency, d.serviceId ?? null, d.contactMethod, d.contactTime ?? null, phone]
        );
        await client.query(
          `INSERT INTO status_events (code, status) VALUES ($1, 'sent')`,
          [code]
        );
        await client.query('COMMIT');
        res.status(201).json({ code, status: 'sent' });
        return;
      } catch (e: any) {
        await client.query('ROLLBACK');
        if (e.code === '23505') continue; // code already used, try another
        if (e.code === '23503') {
          res.status(400).json({ error: 'unknown serviceId' });
          return;
        }
        throw e;
      }
    }
    res.status(500).json({ error: 'could not create a unique code' });
  } catch (err) {
    next(err);
  } finally {
    client?.release();
  }
});

// GET /api/requests/:code -> progress of one request (no personal data)
router.get('/:code', async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const found = await pool.query(
      `SELECT code, status, created_at AS "createdAt" FROM requests WHERE code = $1`,
      [code]
    );
    if (found.rowCount === 0) {
      res.status(404).json({ error: 'not found' });
      return;
    }
    const history = await pool.query(
      `SELECT status, created_at AS "at" FROM status_events WHERE code = $1 ORDER BY id`,
      [code]
    );
    res.json({ ...found.rows[0], history: history.rows });
  } catch (err) {
    next(err);
  }
});

export default router;
