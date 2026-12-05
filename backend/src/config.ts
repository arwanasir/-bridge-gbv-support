import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const config = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgres://compass:compass_dev_pw@localhost:5433/compass',
  providerPin: process.env.PROVIDER_PIN || '2468',
  // Private AI chat. Without an API key it still works, with simple fixed replies.
  chatEnabled: process.env.CHAT_ENABLED !== 'false',
  chatModel: process.env.CHAT_MODEL || 'claude-opus-5-5',
  // Optional local speech service for Amharic / Afaan Oromoo (see tts/README.md).
  ttsUrl: process.env.TTS_URL || 'http://127.0.0.1:5005',
};
