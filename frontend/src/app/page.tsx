import { redirect } from "next/navigation";

/**
 * Root route always sends learners to the learning path.
 */
export default function HomePage() {
  redirect("/learn");
}
