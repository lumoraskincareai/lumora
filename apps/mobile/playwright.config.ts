import { defineConfig } from "@playwright/test";

// UI tests run the web build of the app in a phone-sized browser against a MOCKED API (e2e/mockApi.ts).
// EXPO_PUBLIC_API_URL is pointed at a dead local port, so even if a mock were missing, nothing can
// reach the real API or database. Run with: npm run e2e -w lumora-app
const PORT = 8099;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: "list",
  outputDir: "./e2e/.results",
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  webServer: {
    command: `npx expo start --web --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 300_000,
    reuseExistingServer: true,
    env: {
      CI: "1",
      BROWSER: "none",
      EXPO_PUBLIC_API_URL: "http://127.0.0.1:4999",
    },
  },
});
