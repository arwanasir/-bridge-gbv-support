import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const config = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgres://compass:compass_dev_pw@localhost:5433/compass',
  providerPin: process.env.PROVIDER_PIN || '2468',
};
