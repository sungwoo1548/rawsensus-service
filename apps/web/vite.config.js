import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import { shared } from "../../scripts/shared.mjs";
import { mapLookupDev } from "./mapLookupDev.js";

// Only the Firebase web app identifiers are safe to ship with this client.
function webConfig() {
  const file = resolve(shared, ".secret/firebase/rawsensus-web-prod.json");
  const { apiKey, projectId, appId, authDomain } = JSON.parse(
    readFileSync(file, "utf8"),
  );
  if (
    !apiKey ||
    !appId ||
    projectId !== "rawsensus-web-prod" ||
    authDomain !== projectId + ".firebaseapp.com"
  ) {
    throw new Error(
      "Check the shared Firebase web configuration for rawsensus-web-prod.",
    );
  }
  return { apiKey, projectId, appId, authDomain };
}

export default defineConfig(({ mode, command }) => {
  const emulator = command === "serve" && mode === "auth-test";
  const config = emulator
    ? {
        apiKey: "demo-key",
        appId: "demo-web",
        projectId: "demo-rawsensus",
        authDomain: "demo-rawsensus.firebaseapp.com",
      }
    : webConfig();
  return {
    plugins: emulator ? [] : [mapLookupDev],
    define: {
      __FIREBASE_WEB__: JSON.stringify(config),
    },
    server: {
      host: "127.0.0.1",
      port: emulator ? 5190 : 5187,
      strictPort: true,
      proxy: {
        "/api/": {
          target: emulator
            ? "http://127.0.0.1:8789"
            : "https://rawsensus-service.kickthebook.workers.dev",
          changeOrigin: true,
        },
      },
      fs: {
        deny: [
          "**/.env",
          "**/.env.*",
          "**/.secret/**",
          "**/*.{crt,pem}",
          "**/.git/**",
        ],
      },
    },
  };
});
