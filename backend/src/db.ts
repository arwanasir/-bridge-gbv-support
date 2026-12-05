import { Pool } from 'pg';
import { config } from './config';

export const pool = new Pool({ connectionString: config.databaseUrl });

// Creates the tables the first time the server starts. Safe to run many times.
export async function ensureSchema(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK (type IN ('health','psychosocial','legal','safety')),
      name JSONB NOT NULL,
      area JSONB NOT NULL,
      hours JSONB NOT NULL,
      phone TEXT NOT NULL,
      last_verified DATE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS requests (
      code TEXT PRIMARY KEY,
      needs TEXT[] NOT NULL,
      urgency TEXT NOT NULL DEFAULT 'normal' CHECK (urgency IN ('normal','urgent')),
      service_id TEXT REFERENCES services(id),
      contact_method TEXT NOT NULL DEFAULT 'none' CHECK (contact_method IN ('sms','call','none')),
      contact_time TEXT CHECK (contact_time IN ('morning','afternoon','evening')),
      phone TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent','received','contacted','completed')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS status_events (
      id SERIAL PRIMARY KEY,
      code TEXT NOT NULL REFERENCES requests(code) ON DELETE CASCADE,
      status TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}
