"use client";

import { Component, type ReactNode } from "react";

import { TactileButton } from "@/components/ui/TactileButton";

type ExerciseErrorBoundaryProps = {
  children: ReactNode;
};

type ExerciseErrorBoundaryState = {
  hasError: boolean;
};

/**
 * Catch render failures in ExerciseRenderer so one bad payload cannot blank the lesson.
 */
export class ExerciseErrorBoundary extends Component<
  ExerciseErrorBoundaryProps,
  ExerciseErrorBoundaryState
> {
  state: ExerciseErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ExerciseErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="rounded-2xl border-2 border-duo-border p-6">
          <h2 className="text-xl font-extrabold text-duo-text">This exercise could not load</h2>
          <p className="mt-2 font-semibold text-duo-muted">
            Go back to the path and start the lesson again.
          </p>
          <TactileButton className="mt-4" onClick={() => this.setState({ hasError: false })}>
            Try again
          </TactileButton>
        </section>
      );
    }
    return this.props.children;
  }
}
