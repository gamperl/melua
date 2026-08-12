import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

/**
 * The foundation specs run against the previewed production build, because
 * vite-plugin-pwa emits the service worker and its precache manifest only on build and
 * the bundle-content checks must inspect real build output.
 */
export default defineConfig({
  testDir: './test',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: `yarn build && yarn preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
