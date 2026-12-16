import { defineConfig, devices } from '@playwright/test';
import { DEV_CLIENT_SECRET } from './src/lib/api/config';

const PORT = 3100;

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx next start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    env: {
      SESSION_SECRET: process.env.SESSION_SECRET ?? 'e2e-secret',
      OAUTH_CLIENT_SECRET: process.env.OAUTH_CLIENT_SECRET || DEV_CLIENT_SECRET,
    },
  },
});
