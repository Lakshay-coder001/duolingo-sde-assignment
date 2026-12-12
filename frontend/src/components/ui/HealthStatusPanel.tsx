"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, LoaderCircle, ServerCrash, Wifi } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { fetchHealth } from "@/lib/api-client";
import { useUiStore } from "@/store/ui-store";
import type { HealthCheckState, HealthResponse } from "@/types/health";

const HEALTH_RETRY_LABEL = "Retry connection";

/**
 * Stage 1 connectivity card. Calls the backend `/health` endpoint and shows
 * loading, success, and error states with Duolingo-style tactile controls.
 */
export function HealthStatusPanel() {
  const prefersReducedMotion = useReducedMotion();
  const isHealthRefreshing = useUiStore((state) => state.isHealthRefreshing);
  const setHealthRefreshing = useUiStore((state) => state.setHealthRefreshing);
  const [checkState, setCheckState] = useState<HealthCheckState>("loading");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const applyHealthResult = useCallback(
    (payload: HealthResponse) => {
      setHealth(payload);
      setErrorMessage(null);
      setCheckState("connected");
      setHealthRefreshing(false);
    },
    [setHealthRefreshing],
  );

  const applyHealthError = useCallback(
    (error: unknown) => {
      setHealth(null);
      setCheckState("error");
      setErrorMessage(error instanceof Error ? error.message : "Unable to reach the API.");
      setHealthRefreshing(false);
    },
    [setHealthRefreshing],
  );

  useEffect(() => {
    let cancelled = false;

    fetchHealth()
      .then((payload) => {
        if (!cancelled) {
          applyHealthResult(payload);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          applyHealthError(error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applyHealthError, applyHealthResult]);

  const retryHealthCheck = useCallback(async () => {
    setHealthRefreshing(true);
    setCheckState("loading");
    setErrorMessage(null);

    try {
      const payload = await fetchHealth();
      applyHealthResult(payload);
    } catch (error: unknown) {
      applyHealthError(error);
    }
  }, [applyHealthError, applyHealthResult, setHealthRefreshing]);

  const motionProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.2 },
      };

  return (
    <motion.section
      {...motionProps}
      aria-labelledby="health-status-heading"
      className="w-full rounded-2xl border-2 border-duo-border bg-duo-surface p-6 shadow-sm"
    >
      <p className="text-sm font-extrabold uppercase tracking-wide text-duo-green">MTSDuolingo</p>
      <h1 id="health-status-heading" className="mt-2 text-3xl font-extrabold text-duo-text">
        Backend connectivity
      </h1>
      <p className="mt-2 text-base font-semibold text-duo-muted">
        Stage 1 checks that this app can reach the FastAPI `/health` endpoint.
      </p>

      <div className="mt-6 rounded-2xl border-2 border-duo-border p-4" aria-live="polite">
        {checkState === "loading" ? (
          <p className="flex items-center gap-2 font-bold text-duo-blue">
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
            Checking API health…
          </p>
        ) : null}

        {checkState === "connected" && health ? (
          <div className="space-y-2">
            <p className="flex items-center gap-2 font-extrabold text-duo-green">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              Connected to the backend
            </p>
            <p className="flex items-center gap-2 font-semibold text-duo-text">
              <Wifi className="h-5 w-5 text-duo-blue" aria-hidden="true" />
              status: {health.status} · database: {health.database}
            </p>
          </div>
        ) : null}

        {checkState === "error" ? (
          <div className="space-y-2">
            <p className="flex items-center gap-2 font-extrabold text-duo-red">
              <ServerCrash className="h-5 w-5" aria-hidden="true" />
              Could not reach the backend
            </p>
            <p className="font-semibold text-duo-text">{errorMessage}</p>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => {
          void retryHealthCheck();
        }}
        disabled={isHealthRefreshing}
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-2xl border-b-4 border-duo-green-shadow bg-duo-green px-5 text-sm font-extrabold uppercase tracking-wide text-white transition-transform hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-0.5 active:border-b-0 disabled:cursor-not-allowed disabled:border-duo-border disabled:bg-duo-muted"
      >
        {isHealthRefreshing ? "Checking…" : HEALTH_RETRY_LABEL}
      </button>
    </motion.section>
  );
}
