/** Shape of `GET /health` from the FastAPI backend. */
export type HealthResponse = {
  status: string;
  database: string;
};

/** UI states for the Stage 1 backend connectivity check. */
export type HealthCheckState = "loading" | "connected" | "error";
