import { defineConfig } from "@playwright/test"

// Lokal Supabase kerak: README, "Testlar" bo'limi.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  // PW_CHANNEL=msedge: Playwright brauzerini yuklamasdan, o'rnatilgan Edge bilan ishlatish.
  use: { baseURL: "http://localhost:3100", trace: "retain-on-failure", channel: process.env.PW_CHANNEL },
  webServer: { command: "npm run start -- --port 3100", url: "http://localhost:3100/privacy", reuseExistingServer: !process.env.CI },
})
