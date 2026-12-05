import { Router } from 'express';
import { pool } from '../db';
import { NEEDS } from '../types';

const router = Router();

const COLUMNS = `id, type, name, area, hours, phone,
  to_char(last_verified, 'YYYY-MM-DD') AS "lastVerified"`;

// GET /api/services                    -> all services
// GET /api/services?type=health,legal  -> only those types
router.get('/', async (req, res, next) => {
  try {
    const raw = typeof req.query.type === 'string' ? req.query.type : '';
    const types = raw
      .split(',')
      .map((t) => t.trim())
      .filter((t) => (NEEDS as readonly string[]).includes(t));

    const result =
      types.length > 0
        ? await pool.query(
            `SELECT ${COLUMNS} FROM services WHERE type = ANY($1) ORDER BY type, id`,
            [types]
          )
        : await pool.query(`SELECT ${COLUMNS} FROM services ORDER BY type, id`);

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
