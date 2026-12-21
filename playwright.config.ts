import { defineConfig, devices } from '@playwright/test';

const secret = 'e2e-secret';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:3000',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'npm run start -- -p 3000',
    url: 'http://localhost:3000/sign-in',
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      AUTH_SECRET: secret,
      ALLOWED_GITHUB_LOGIN: 'shiva',
      AUTH_GITHUB_ID: 'e2e-client',
      AUTH_GITHUB_SECRET: 'e2e-secret-value',
      APP_URL: 'http://localhost:3000',
      ALLOW_MEMORY_STORE: '1',
    },
  },
});
