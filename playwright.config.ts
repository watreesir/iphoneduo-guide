import { defineConfig, devices } from '@playwright/test';
const port = Number(process.env.E2E_PORT || 3100);
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${port}`;
// Run the same public journeys against a completed build when validating release
// behavior. Build with NEXT_DIST_DIR=.next-production-e2e before this mode.
const useBuild = process.env.E2E_USE_BUILD === 'true';
export default defineConfig({
  testDir: './tests/e2e/specs',
  testMatch: [
    'guide.spec.ts',
    'experience.spec.ts',
    'creator.spec.ts',
    'reference.spec.ts',
    'open-source.spec.ts',
  ],
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: {
    command: `pnpm ${useBuild ? 'start' : 'dev'} --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      NEXT_DIST_DIR: useBuild ? '.next-production-e2e' : '.next-e2e',
      NEXT_PUBLIC_BASE_URL: 'https://iphoneduo.io',
      VERCEL_ENV: 'preview',
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
