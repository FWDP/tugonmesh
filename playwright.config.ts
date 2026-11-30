import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 2,
  use: {
    baseURL: 'http://localhost:3100',
    ...devices['Desktop Chrome'],
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : undefined,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run start -- --port 3100 --hostname 127.0.0.1',
    url: 'http://localhost:3100',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
