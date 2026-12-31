import { defineConfig } from "@playwright/test";
const auth = process.env.RAWSENSUS_TEST_AUTH === "1";
const baseURL = auth ? "http://127.0.0.1:5190" : "http://127.0.0.1:5187";
const authTests = [
  "**/auth.spec.js",
  "**/guide-sync.spec.js",
  "**/guide-recovery.spec.js",
  "**/sync.spec.js",
  "**/persistence.spec.js",
  "**/api.spec.js",
  "**/activity.spec.js",
  "**/feed-api.spec.js",
  "**/tasting-api.spec.js",
  "**/public-feed.spec.js",
];
export default defineConfig({
  testDir: "./tests",
  ...(auth ? { testMatch: authTests } : { testIgnore: authTests }),
  workers: auth ? 1 : 4,
  expect: { timeout: 7000 },
  use: {
    actionTimeout: 9000,
    baseURL,
    reducedMotion: "reduce",
    channel: "chrome",
  },
  webServer: [
    ...(auth
      ? [
          {
            command: "npm run dev:auth-api",
            url: "http://127.0.0.1:8789/ready",
            timeout: 45000,
          },
        ]
      : []),
    {
      command: auth ? "vite --mode auth-test" : "vite",
      url: baseURL,
      reuseExistingServer: !auth,
      timeout: 30000,
    },
  ],
});
