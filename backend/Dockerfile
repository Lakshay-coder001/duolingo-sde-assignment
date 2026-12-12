# Single-worker FastAPI image for Railway. Migrations and seed run in start.sh
# after the persistent volume mounts, never during this build.
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

# sqlite3 CLI is used for volume backups and inspection on the running replica.
RUN apt-get update \
    && apt-get install -y --no-install-recommends sqlite3 \
    && rm -rf /var/lib/apt/lists/*

COPY pyproject.toml ./
COPY alembic.ini ./
COPY alembic ./alembic
COPY app ./app
COPY seed ./seed
COPY start.sh ./start.sh
COPY data/.gitkeep ./data/.gitkeep

# Install runtime dependencies from pyproject.toml, then force LF + executable
# start.sh so Windows checkouts cannot break the Railway entrypoint.
RUN pip install --no-cache-dir . \
    && sed -i 's/\r$//' start.sh \
    && chmod +x start.sh

EXPOSE 8000

CMD ["bash", "start.sh"]
