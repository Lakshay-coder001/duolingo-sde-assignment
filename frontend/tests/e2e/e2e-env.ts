import { execFileSync } from "node:child_process";
import path from "node:path";

/** Isolated FastAPI origin used by the Stage 8 Playwright suite. */
export const E2E_API_ORIGIN = "http://127.0.0.1:8010";

const BACKEND_ROOT = path.resolve(__dirname, "..", "..", "..", "backend");
const PYTHON_EXECUTABLE = path.join(
  BACKEND_ROOT,
  ".venv",
  process.platform === "win32" ? "Scripts\\python.exe" : "bin/python",
);

/**
 * Restore the default learner on the isolated E2E database before a scenario.
 */
export function resetE2eLearner(): void {
  execFileSync(PYTHON_EXECUTABLE, ["-m", "seed.e2e_reset"], {
    cwd: BACKEND_ROOT,
    env: {
      ...process.env,
      DATABASE_URL: "sqlite:///./data/e2e-duolingo.db",
    },
    stdio: "pipe",
  });
}
