import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const inCi = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  globalSetup: './src/config/global-setup.ts',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  workers: inCi ? 2 : undefined,
  forbidOnly: inCi,
  // In CI a failed test runs once more, to show whether it always fails. One that passes only then still fails the build.
  retries: inCi ? 1 : 0,
  failOnFlakyTests: inCi,
  reporter: inCi
    ? [['github'], ['list'], ['html', { open: 'never' }], ['allure-playwright']]
    : //: [['list'], ['html', { open: 'never' }]],
      [['list'], ['html', { open: 'never' }], ['allure-playwright']],
  use: {
    baseURL: env.baseUrl,
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    // A trace holds login tokens and typed passwords, and CI reports can be downloaded. So traces stay on your computer.
    trace: inCi ? 'off' : 'retain-on-failure',
    // Shows the browser on your computer. CI has no screen. API and database tests never open a browser.
    headless: inCi,
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'db', testDir: './tests/db' },
    { name: 'ui', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
    { name: 'e2e', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'] } },
    {
      // Tests that reset the data, move the clock or switch bugs on change the app for everybody.
      // So they run one at a time, and only after all the others have finished.
      name: 'serial',
      testDir: './tests/serial',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['api', 'db', 'ui', 'e2e'],
      fullyParallel: false,
      workers: 1,
    },
  ],
});
