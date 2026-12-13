import { expect, type APIRequestContext, type Page } from "@playwright/test";

import { E2E_API_ORIGIN } from "./e2e-env";

type PathLesson = {
  id: number;
  title: string;
  order_index: number;
};

type PathSkill = {
  title: string;
  status: "completed" | "available" | "locked";
  completed_lessons: number;
  total_lessons: number;
  next_lesson_id: number | null;
  lessons: PathLesson[];
};

type PathUnit = {
  skills: PathSkill[];
};

type CoursePathResponse = {
  course: { id: number };
  units: PathUnit[];
};

type LearnerStats = {
  total_xp: number;
  hearts: number;
  max_hearts: number;
  today_xp: number;
  daily_xp_goal: number;
  current_streak: number;
};

/**
 * Load the live course path from the isolated FastAPI process.
 */
export async function fetchCoursePath(request: APIRequestContext): Promise<CoursePathResponse> {
  const coursesResponse = await request.get(`${E2E_API_ORIGIN}/api/v1/courses`);
  expect(coursesResponse.ok()).toBeTruthy();
  const coursesPayload = (await coursesResponse.json()) as { courses: Array<{ id: number }> };
  const courseId = coursesPayload.courses[0]?.id;
  expect(courseId).toBeGreaterThan(0);
  const pathResponse = await request.get(`${E2E_API_ORIGIN}/api/v1/courses/${courseId}/path`);
  expect(pathResponse.ok()).toBeTruthy();
  return (await pathResponse.json()) as CoursePathResponse;
}

/**
 * Load authoritative learner stats from the isolated FastAPI process.
 */
export async function fetchLearnerStats(request: APIRequestContext): Promise<LearnerStats> {
  const response = await request.get(`${E2E_API_ORIGIN}/api/v1/me/stats`);
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as LearnerStats;
}

/**
 * Find a skill on the seeded path by title.
 */
export function findSkill(path: CoursePathResponse, title: string): PathSkill {
  for (const unit of path.units) {
    const skill = unit.skills.find((item) => item.title === title);
    if (skill) {
      return skill;
    }
  }
  throw new Error(`Skill ${title} was not found on the course path.`);
}

/**
 * Open an available skill from `/learn` and start its next lesson.
 */
export async function startSkillLesson(page: Page, skillTitle: string): Promise<void> {
  await page.goto("/learn");
  await expect(page.getByTestId("learning-path-ready")).toBeVisible();
  await page.getByRole("button", { name: `${skillTitle}, available` }).click();
  await page.getByRole("link", { name: /START \+10 XP/ }).click();
  await expect(page.getByRole("button", { name: "CHECK" })).toBeVisible();
}

/**
 * Submit the current exercise and continue after the feedback bar.
 */
export async function checkAndContinue(page: Page): Promise<void> {
  await page.getByRole("button", { name: "CHECK" }).click();
  await page.getByRole("button", { name: "CONTINUE" }).click();
}

/**
 * Complete the seeded Food lesson 1 through all five exercise types.
 */
export async function completeFoodLessonOne(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Café" }).click();
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "I want a coffee, please" })).toBeVisible();
  for (const token of ["Quiero", "un", "café", "por", "favor"]) {
    await page
      .getByRole("group", { name: "Word bank" })
      .getByRole("button", { name: token })
      .click();
  }
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "Match café drinks" })).toBeVisible();
  const pairs: Array<[string, string]> = [
    ["coffee", "café"],
    ["water", "agua"],
    ["please", "por favor"],
    ["I want", "quiero"],
  ];
  for (const [left, right] of pairs) {
    await page.getByRole("button", { name: left, exact: true }).click();
    await page.getByRole("button", { name: right, exact: true }).click();
  }
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "Complete the café order" })).toBeVisible();
  await page.getByRole("button", { name: "café", exact: true }).click();
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "Water", exact: true })).toBeVisible();
  await page.getByPlaceholder("Type in Spanish").fill("agua");
  await page.getByRole("button", { name: "CHECK" }).click();
  await page.getByRole("button", { name: "CONTINUE" }).click();
}

/**
 * Answer every Food lesson 1 exercise incorrectly so hearts fall from 5 to 0.
 */
export async function failFoodLessonOne(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Agua" }).click();
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "I want a coffee, please" })).toBeVisible();
  await page
    .getByRole("group", { name: "Word bank" })
    .getByRole("button", { name: "agua" })
    .click();
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "Match café drinks" })).toBeVisible();
  const wrongPairs: Array<[string, string]> = [
    ["coffee", "agua"],
    ["water", "café"],
    ["please", "quiero"],
    ["I want", "por favor"],
  ];
  for (const [left, right] of wrongPairs) {
    await page.getByRole("button", { name: left, exact: true }).click();
    await page.getByRole("button", { name: right, exact: true }).click();
  }
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "Complete the café order" })).toBeVisible();
  await page.getByRole("button", { name: "agua", exact: true }).click();
  await checkAndContinue(page);

  await expect(page.getByRole("heading", { name: "Water", exact: true })).toBeVisible();
  await page.getByPlaceholder("Type in Spanish").fill("hola");
  await page.getByRole("button", { name: "CHECK" }).click();
  await page.getByRole("button", { name: "CONTINUE" }).click();
}
