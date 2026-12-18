import { defineConfig, devices } from "@playwright/test"

// Browser tests run against the built app, served by `vite preview` on a port of
// its own so a dev server on 5173 is left alone. `yarn validate` runs them too,
// so the build is made first when there is none.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [["github"], ["list"]] : [["list"]],
  use: {
    baseURL: "http://localhost:4173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // The layout changes below 480px and again between 481px and 768px, so the
    // narrow cases run on a phone-sized viewport too.
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "yarn vite build && yarn vite preview --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
