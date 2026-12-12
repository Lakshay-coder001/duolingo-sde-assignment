import { LessonPlayer } from "@/features/lesson/LessonPlayer";

type LessonPageProps = {
  params: Promise<{ lessonId: string }>;
};

/**
 * Distraction-free lesson route. The player talks to session APIs.
 */
export default async function LessonPage({ params }: LessonPageProps) {
  const { lessonId } = await params;
  return <LessonPlayer lessonId={Number(lessonId)} />;
}
