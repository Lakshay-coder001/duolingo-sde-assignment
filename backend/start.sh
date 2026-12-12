#!/usr/bin/env bash
# Railway/runtime entrypoint. Migrations and the idempotent seed run here after
# the volume mounts (never during Docker image build). Uvicorn stays single-worker.
set -euo pipefail

# Create the SQLite parent directory when DATABASE_URL points at a file path.
# Railway production uses four slashes: sqlite:////data/duolingo.db
DATABASE_URL="${DATABASE_URL:-sqlite:///./data/duolingo.db}"
if [[ "${DATABASE_URL}" == sqlite:///* ]]; then
  db_path="${DATABASE_URL#sqlite:///}"
  if [[ -n "${db_path}" && "${db_path}" != ":memory:" ]]; then
    mkdir -p "$(dirname "${db_path}")"
  fi
fi

alembic upgrade head
python -m seed

PORT="${PORT:-8000}"
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT}" --workers 1
