import { defineConfig } from '@playwright/test';

const host = '127.0.0.1';
const port = 4174;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://${host}:${port}`,
    viewport: { width: 1440, height: 980 },
    colorScheme: 'light',
    locale: 'zh-CN',
    acceptDownloads: true,
  },
  webServer: {
    command: `npm run build && npm run preview -- --host ${host} --port ${port}`,
    url: `http://${host}:${port}`,
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
