import { defineConfig } from 'vitest/config'

// Dummy values so config/env.js validates without a real .env. Nothing in the
// unit tests talks to these services; integration tests point DATABASE_URL at
// a throwaway database via TEST_DATABASE_URL.
const testEnv = {
  // Point dotenv at a file that doesn't exist so a local .env can't leak in.
  DOTENV_CONFIG_PATH: 'test/.env.does-not-exist',
  NODE_ENV: 'test',
  DATABASE_URL:
    process.env.TEST_DATABASE_URL ?? 'postgres://test:test@localhost:5432/test',
  FRONTEND_URL: 'https://portage.example',
  ADMIN_URL: 'https://admin.portage.example',
  ADMIN_TOKEN: 'test-admin-token-0123456789',
  RECAPTCHA_SECRET_KEY: 'test-recaptcha-secret',
  DROPBOX_APP_KEY: 'test-dropbox-key',
  DROPBOX_APP_SECRET: 'test-dropbox-secret',
  DROPBOX_REFRESH_TOKEN: 'test-dropbox-refresh',
  DROPBOX_UPLOAD_FOLDER: '/test',
  BUCKET_ENDPOINT: 'https://bucket.example',
  BUCKET_ACCESS_KEY: 'test-access-key',
  BUCKET_SECRET_KEY: 'test-secret-key',
  BUCKET_NAME: 'test-bucket',
}

export default defineConfig({
  test: {
    env: testEnv,
    mockReset: true,
    restoreMocks: true,
  },
})
