import { defineConfig, devices } from '@playwright/test';
import path from 'path';

export default defineConfig({
  testDir: path.resolve(__dirname, 'tests'),
  reporter: [['html', { outputFolder: path.resolve(__dirname, 'playwright-report') }]],
  fullyParallel: true,
  forbidOnly: false,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://localhost:4200',
    headless: true,
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],

  webServer: {
    command: 'yarn start:test-env',
    url: 'http://localhost:4200',
    reuseExistingServer: false,
    timeout: 120000,
    cwd: path.resolve(__dirname, '../../'),
  },
});