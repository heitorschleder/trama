import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://127.0.0.1:8431", ...devices["Desktop Chrome"] },
  webServer: {
    command: "npm run specimen:build && npx vite preview --config specimen/vite.config.ts --host 127.0.0.1",
    url: "http://127.0.0.1:8431",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
