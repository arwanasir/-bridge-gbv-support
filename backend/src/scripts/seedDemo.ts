import { pool, ensureSchema } from '../db';

// Adds 6 FICTIONAL demo requests so the dashboard is not empty (for the video).
// Run "npm run seed" first, because requests point to services.
const demo = [
  { code: 'QC-1001', needs: ['health'], urgency: 'normal', service: 's1', method: 'sms', time: 'morning', phone: '+251 900 111 001', status: 'completed' },
  { code: 'QC-1002', needs: ['legal', 'psychosocial'], urgency: 'normal', service: 's7', method: 'call', time: 'afternoon', phone: '+251 900 111 002', status: 'contacted' },
  { code: 'QC-1003', needs: ['safety'], urgency: 'urgent', service: 's10', method: 'sms', time: 'evening', phone: '+251 900 111 003', status: 'received' },
  { code: 'QC-1004', needs: ['psychosocial'], urgency: 'normal', service: 's4', method: 'none', time: null, phone: '', status: 'sent' },
  { code: 'QC-1005', needs: ['health', 'safety'], urgency: 'urgent', service: 's2', method: 'call', time: 'morning', phone: '+251 900 111 005', status: 'sent' },
  { code: 'QC-1006', needs: ['legal'], urgency: 'normal', service: 's8', method: 'sms', time: 'afternoon', phone: '+251 900 111 006', status: 'received' },
];

const history: Record<string, string[]> = {
  sent: ['sent'],
  received: ['sent', 'received'],
  contacted: ['sent', 'received', 'contacted'],
  completed: ['sent', 'received', 'contacted', 'completed'],
};

async function main() {
  await ensureSchema();
  for (const d of demo) {
    const inserted = await pool.query(
      `INSERT INTO requests (code, needs, urgency, service_id, contact_method, contact_time, phone, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (code) DO NOTHING RETURNING code`,
      [d.code, d.needs, d.urgency, d.service, d.method, d.time, d.phone, d.status]
    );
    if (inserted.rowCount) {
      for (const st of history[d.status]) {
        await pool.query(`INSERT INTO status_events (code, status) VALUES ($1, $2)`, [d.code, st]);
      }
    }
  }
  console.log('Demo requests added.');
  await pool.end();
}

main().catch((err) => {
  console.error('Demo seed failed:', err);
  process.exit(1);
});
