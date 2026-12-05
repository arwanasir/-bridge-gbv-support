import fs from 'fs';
import path from 'path';
import { pool, ensureSchema } from '../db';

// Reads content/services.json and puts every service into the database.
// Safe to run again and again: it updates the services that already exist.
async function main() {
  await ensureSchema();
  const file = path.resolve(__dirname, '../../../content/services.json');
  const services = JSON.parse(fs.readFileSync(file, 'utf8'));

  for (const s of services) {
    await pool.query(
      `INSERT INTO services (id, type, name, area, hours, phone, last_verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         type = EXCLUDED.type,
         name = EXCLUDED.name,
         area = EXCLUDED.area,
         hours = EXCLUDED.hours,
         phone = EXCLUDED.phone,
         last_verified = EXCLUDED.last_verified`,
      [s.id, s.type, JSON.stringify(s.name), JSON.stringify(s.area), JSON.stringify(s.hours), s.phone, s.lastVerified]
    );
  }
  console.log(`Seeded ${services.length} services.`);
  await pool.end();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
