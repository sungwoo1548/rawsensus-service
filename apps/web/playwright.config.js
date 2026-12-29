import { defineConfig } from "@playwright/test";
const auth = process.env.RAWSENSUS_TEST_AUTH === "1";
const baseURL = auth ? "http://127.0.0.1:5190" : "http://127.0.0.1:5187";
export default defineConfig({
  testDir: "./tests",
  ...(auth
    ? { testMatch: "**/auth.spec.js" }
    : { testIgnore: "**/auth.spec.js" }),
  workers: 4,
  use: { baseURL, reducedMotion: "reduce", channel: "chrome" },
  webServer: {
    command: auth ? "vite --mode auth-test" : "vite",
    url: baseURL,
    reuseExistingServer: !auth,
    timeout: 30000,
  },
});
