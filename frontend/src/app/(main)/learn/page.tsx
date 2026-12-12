import { LearningPath } from "@/features/learning-path/LearningPath";

/**
 * Learning path route. Course and skill data come from the backend.
 */
export default function LearnPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="sr-only">Learn</h1>
      <LearningPath />
    </div>
  );
}
