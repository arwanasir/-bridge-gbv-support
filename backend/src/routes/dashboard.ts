import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requirePin } from '../middleware/pin';
import { NEEDS, STATUSES } from '../types';

const router = Router();
router.use(requirePin);

// GET /api/dashboard/requests?need=health&status=sent
router.get('/requests', async (req, res, next) => {
  try {
    const need = typeof req.query.need === 'string' ? req.query.need : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';

    const where: string[] = [];
    const params: string[] = [];
    if ((NEEDS as readonly string[]).includes(need)) {
      params.push(need);
      where.push(`$${params.length} = ANY(r.needs)`);
    }
    if ((STATUSES as readonly string[]).includes(status)) {
      params.push(status);
      where.push(`r.status = $${params.length}`);
    }

    const result = await pool.query(
      `SELECT r.code, r.needs, r.urgency,
              r.service_id AS "serviceId", s.name AS "serviceName",
              r.contact_method AS "contactMethod", r.contact_time AS "contactTime",
              r.phone, r.status, r.created_at AS "createdAt"
         FROM requests r
         LEFT JOIN services s ON s.id = r.service_id
         ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
        ORDER BY (r.urgency = 'urgent') DESC, r.created_at DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/stats -> simple anonymous counts
router.get('/stats', async (_req, res, next) => {
  try {
    const total = await pool.query(`SELECT COUNT(*)::int AS n FROM requests`);
    const byStatus = await pool.query(
      `SELECT status, COUNT(*)::int AS n FROM requests GROUP BY status`
    );
    const byNeed = await pool.query(
      `SELECT x AS need, COUNT(*)::int AS n FROM requests, unnest(needs) AS x GROUP BY x`
    );

    const statusCounts: Record<string, number> = {};
    STATUSES.forEach((s) => (statusCounts[s] = 0));
    byStatus.rows.forEach((r) => (statusCounts[r.status] = r.n));

    const needCounts: Record<string, number> = {};
    NEEDS.forEach((n) => (needCounts[n] = 0));
    byNeed.rows.forEach((r) => (needCounts[r.need] = r.n));

    res.json({ total: total.rows[0].n, byStatus: statusCounts, byNeed: needCounts });
  } catch (err) {
    next(err);
  }
});

const patchSchema = z.object({ status: z.enum(STATUSES) });

// PATCH /api/dashboard/requests/:code   body: { "status": "received" }
router.patch('/requests/:code', async (req, res, next) => {
  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad status' });
    return;
  }
  try {
    const code = req.params.code.trim().toUpperCase();
    const updated = await pool.query(
      `UPDATE requests SET status = $1 WHERE code = $2 RETURNING code, status`,
      [parsed.data.status, code]
    );
    if (updated.rowCount === 0) {
      res.status(404).json({ error: 'not found' });
      return;
    }
    await pool.query(`INSERT INTO status_events (code, status) VALUES ($1, $2)`, [
      code,
      parsed.data.status,
    ]);
    res.json(updated.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
