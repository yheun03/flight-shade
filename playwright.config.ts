import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 2,
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:4173/flight-shade/',
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: process.env.CI
      ? 'npm run preview:pages'
      : 'npm run build:pages && npm run preview:pages',
    url: 'http://127.0.0.1:4173/flight-shade/',
    reuseExistingServer: false,
    timeout: 60000,
  },
})
