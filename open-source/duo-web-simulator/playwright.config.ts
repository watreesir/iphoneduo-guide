import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4174',
    ...devices['Desktop Chrome'],
    viewport: { width: 1440, height: 1080 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    channel: process.env.PLAYWRIGHT_CHANNEL,
    launchOptions: {
      args:
        process.env.PLAYWRIGHT_USE_METAL === 'true'
          ? ['--use-angle=metal']
          : ['--enable-unsafe-swiftshader'],
    },
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run preview -- --port 4174',
        url: 'http://127.0.0.1:4174',
        reuseExistingServer: false,
      },
});
