export const env = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  USE_MOCK_API: import.meta.env.VITE_USE_MOCK_API !== 'false',
  MOCK_DELAY_MS: Number(import.meta.env.VITE_MOCK_DELAY_MS ?? 1800),
  TG_BOT_USERNAME: String(import.meta.env.VITE_TG_BOT_USERNAME || 'kopi_notify_bot')
    .trim()
    .replace(/^@/, ''),
} as const;
