import { defineConfig } from '@playwright/test';
const production = process.env.JM_TEST_PRODUCTION === "1";
const baseURL = production ? "http://127.0.0.1:3179" : "http://127.0.0.1:3000";
export default defineConfig({
  testDir: './e2e', timeout: 90000, workers: 2,
  expect: { timeout: 15000 },
  use: { baseURL, channel: 'chrome', actionTimeout: 35000,
    serviceWorkers: 'block', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: production ? 'npm run start -- --hostname 127.0.0.1 --port 3179' : 'npm run dev',
    url: baseURL, reuseExistingServer: !production, timeout: 120000,
    ...(production ? {env:{INSTAFIX_WORKER_URL:"",INSTAFIX_WORKER_SECRET:""}} : {})
  }
});
