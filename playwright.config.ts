import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  // Every test must be able to run alone and in any order, so they can all run in parallel.
  fullyParallel: true,
  // A stray test.only must never reach the main branch.
  forbidOnly: isCI,
  // Retries are for CI only. Locally a failure should be loud, and a retry that passes is reported as flaky.
  retries: isCI ? 2 : 0,
  // One worker in CI, as the Playwright docs advise: stable and reproducible. Speed comes from sharding jobs.
  workers: isCI ? 1 : undefined,
  reporter: isCI
    ? [['list'], ['blob'], ['junit', { outputFile: 'test-results/junit.xml' }], ['github']]
    : [['list'], ['html', { open: 'never' }]],
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:4200',
    // Evidence for a failure, without paying the cost on every passing test.
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    testIdAttribute: 'data-testid',
  },
  projects: [
    // Runs first: reloads the seed data and signs in once per role.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'api',
      testDir: './tests/api',
      dependencies: ['setup'],
    },
    {
      name: 'chromium',
      testDir: './tests/e2e',
      testIgnore: /visual\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/admin.json' },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testDir: './tests/e2e',
      testIgnore: /visual\.spec\.ts/,
      use: { ...devices['Desktop Firefox'], storageState: 'playwright/.auth/admin.json' },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testDir: './tests/e2e',
      testIgnore: /visual\.spec\.ts/,
      use: { ...devices['Desktop Safari'], storageState: 'playwright/.auth/admin.json' },
      dependencies: ['setup'],
    },
    {
      // Screenshots depend on the browser build and the operating system,
      // so visual tests run in one browser only and on demand: npm run test:visual
      name: 'visual',
      testDir: './tests/e2e',
      testMatch: /visual\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/stable.json' },
      dependencies: ['setup'],
    },
  ],
});
