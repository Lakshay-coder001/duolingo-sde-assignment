import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const FRONTEND_ROOT = __dirname;
const BACKEND_ROOT = path.resolve(FRONTEND_ROOT, "..", "backend");
const PYTHON_EXECUTABLE = path.join(
  BACKEND_ROOT,
  ".venv",
  process.platform === "win32" ? "Scripts\\python.exe" : "bin/python",
);
const E2E_API_ORIGIN = "http://127.0.0.1:8010";
const E2E_APP_ORIGIN = "http://127.0.0.1:3010";

/**
 * Stage 8 Playwright config. Tests run against live FastAPI + Next.js using an
 * isolated SQLite file so `backend/data/duolingo.db` stays untouched.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: E2E_APP_ORIGIN,
    trace: "on-first-retry",
    viewport: { width: 1440, height: 900 },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: [
    {
      command: `"${PYTHON_EXECUTABLE}" -m seed.e2e_server`,
      cwd: BACKEND_ROOT,
      url: `${E2E_API_ORIGIN}/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        DATABASE_URL: "sqlite:///./data/e2e-duolingo.db",
        CORS_ORIGINS: `${E2E_APP_ORIGIN},http://localhost:3010`,
      },
    },
    {
      command: "npx next dev --hostname 127.0.0.1 --port 3010",
      cwd: FRONTEND_ROOT,
      url: `${E2E_APP_ORIGIN}/learn`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        E2E_NEXT: "1",
        NEXT_PUBLIC_API_BASE_URL: E2E_API_ORIGIN,
      },
    },
  ],
});
