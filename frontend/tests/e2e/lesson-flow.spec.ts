import { expect, test } from "@playwright/test";

import { E2E_API_ORIGIN, resetE2eLearner } from "./e2e-env";
import {
  completeFoodLessonOne,
  failFoodLessonOne,
  fetchCoursePath,
  fetchLearnerStats,
  findSkill,
  startSkillLesson,
} from "./lesson-helpers";

test.beforeEach(() => {
  resetE2eLearner();
});

test("completes a full lesson across all five exercise types and persists progress", async ({
  page,
  request,
}) => {
  const before = await fetchLearnerStats(request);
  expect(before.total_xp).toBe(30);

  await startSkillLesson(page, "Food");
  await completeFoodLessonOne(page);

  const completeDialog = page.getByRole("dialog", { name: "Lesson complete" });
  await expect(completeDialog).toBeVisible();
  await expect(completeDialog.getByText("+10")).toBeVisible();
  await expect(completeDialog.getByText("100%")).toBeVisible();
  await completeDialog.getByRole("button", { name: "Continue" }).click();

  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByTestId("learning-path-ready")).toBeVisible();
  await expect(page.getByRole("complementary").getByText("40 / 20 XP")).toBeVisible();
  const foodNode = page.getByRole("button", { name: "Food, available" });
  await foodNode.click();
  await expect(foodNode).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("dialog", { name: "Food lessons" })).toBeVisible();
  await expect(page.getByText("Lesson 2 of 2")).toBeVisible();

  await page.goto("/profile");
  await expect(page.getByRole("main").getByText("40", { exact: true })).toBeVisible();
  await expect(page.getByRole("main").getByText("Total XP")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Demo Learner" })).toBeVisible();
  await expect(page.getByRole("main").getByText("40", { exact: true })).toBeVisible();

  const after = await fetchLearnerStats(request);
  expect(after.total_xp).toBe(40);
  expect(after.today_xp).toBe(40);

  const path = await fetchCoursePath(request);
  const food = findSkill(path, "Food");
  expect(food.completed_lessons).toBe(1);
  expect(food.status).toBe("available");
});

test("deducts a heart for a wrong answer and persists stats after reload", async ({
  page,
  request,
}) => {
  await startSkillLesson(page, "Food");
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Agua" }).click();
  await page.getByRole("button", { name: "CHECK" }).click();

  await expect(page.getByText("Correct solution:")).toBeVisible();
  await expect(page.getByRole("contentinfo").getByText("Café", { exact: true })).toBeVisible();
  await expect(page.locator("header").getByText("4", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "CONTINUE" }).click();

  await page.getByRole("button", { name: "Quit lesson" }).click();
  await page.getByRole("button", { name: "End Session" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("button", { name: "Hearts 4 of 5" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Hearts 4 of 5" })).toBeVisible();
  const stats = await fetchLearnerStats(request);
  expect(stats.hearts).toBe(4);
  expect(stats.total_xp).toBe(30);
});

test("shows the out-of-hearts modal, refills with practice, and starts a lesson again", async ({
  page,
  request,
}) => {
  await startSkillLesson(page, "Food");
  await failFoodLessonOne(page);

  const outOfHearts = page.getByRole("dialog", { name: "Out of hearts" });
  await expect(outOfHearts).toBeVisible();
  await expect(outOfHearts.getByRole("button", { name: "Refill (+1 Heart)" })).toBeVisible();
  await outOfHearts.getByRole("button", { name: "Refill (+1 Heart)" }).click();
  await expect(page.getByText("+1 Heart restored!")).toBeVisible();
  await expect(outOfHearts).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "CHECK" })).toBeVisible();

  const stats = await fetchLearnerStats(request);
  expect(stats.hearts).toBe(1);
});

test("refills a heart from the /learn Hearts popover when hearts are below max", async ({
  page,
  request,
}) => {
  await startSkillLesson(page, "Food");
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Agua" }).click();
  await page.getByRole("button", { name: "CHECK" }).click();
  await page.getByRole("button", { name: "CONTINUE" }).click();
  await page.getByRole("button", { name: "Quit lesson" }).click();
  await page.getByRole("button", { name: "End Session" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("button", { name: "Hearts 4 of 5" })).toBeVisible();

  await page.getByRole("button", { name: "Hearts 4 of 5" }).click();
  const heartsDialog = page.getByRole("dialog", { name: "Hearts details" });
  await expect(heartsDialog).toBeVisible();
  await heartsDialog.getByRole("button", { name: "Refill (+1 Heart)" }).click();
  await expect(page.getByText("+1 Heart restored!")).toBeVisible();
  await expect(page.getByRole("button", { name: "Hearts 5 of 5" })).toBeVisible();

  const stats = await fetchLearnerStats(request);
  expect(stats.hearts).toBe(5);
});

test("resumes the session at current_exercise_index after a mid-lesson refresh", async ({
  page,
}) => {
  await startSkillLesson(page, "Food");
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Café" }).click();
  await page.getByRole("button", { name: "CHECK" }).click();
  await page.getByRole("button", { name: "CONTINUE" }).click();
  await expect(page.getByRole("heading", { name: "I want a coffee, please" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "I want a coffee, please" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "CHECK" })).toBeVisible();
});

test("blocks a locked lesson in the UI and with direct API calls", async ({ page, request }) => {
  const path = await fetchCoursePath(request);
  const family = findSkill(path, "Family");
  expect(family.status).toBe("locked");
  const lockedLessonId = family.lessons[0]?.id ?? family.next_lesson_id;
  expect(lockedLessonId).toBeTruthy();

  const lessonResponse = await request.get(`${E2E_API_ORIGIN}/api/v1/lessons/${lockedLessonId}`);
  expect(lessonResponse.status()).toBe(403);
  const sessionResponse = await request.post(`${E2E_API_ORIGIN}/api/v1/sessions`, {
    data: { lesson_id: lockedLessonId },
  });
  expect(sessionResponse.status()).toBe(403);

  await page.goto(`/lesson/${lockedLessonId}`);
  await expect(page.getByRole("heading", { name: "Skill locked" })).toBeVisible();
  await expect(
    page.getByText("Complete all lessons in the previous skill to unlock!"),
  ).toBeVisible();

  await page.goto("/learn");
  await page.getByRole("button", { name: "Family, locked" }).click();
  await expect(
    page.getByText("Complete all lessons in the previous skill to unlock!"),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /START \+10 XP/ })).toHaveCount(0);
});

test("retries a dropped answer submit without losing the current step", async ({ page }) => {
  let answerAttempts = 0;
  await page.route("**/api/v1/sessions/*/answers", async (route) => {
    answerAttempts += 1;
    if (answerAttempts === 1) {
      await route.abort("failed");
      return;
    }
    await route.continue();
  });

  await startSkillLesson(page, "Food");
  await page.getByRole("button", { name: "Café" }).click();
  await page.getByRole("button", { name: "CHECK" }).click();
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("button", { name: "CONTINUE" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Coffee", exact: true })).toBeVisible();
});

test("opens stats popovers on hover and click and shows the redesigned streak panel", async ({
  page,
}) => {
  await page.goto("/learn");
  await expect(page.getByTestId("learning-path-ready")).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/dark/);

  const streakButton = page.getByRole("button", { name: "Streak 1" });
  await streakButton.hover();
  const streakDialog = page.getByRole("dialog", { name: "Streak details" });
  await expect(streakDialog).toBeVisible();
  await expect(streakDialog.getByText("1 day streak")).toBeVisible();
  await expect(streakDialog.getByText(/Longest streak:/)).toBeVisible();
  await expect(streakDialog.getByText("Friend Streaks", { exact: true })).toBeVisible();
  await expect(streakDialog.getByText("0 active Friend Streaks")).toBeVisible();
  await expect(streakDialog.locator('img[src="/icons/friend-streak.png"]')).toBeVisible();
  await expect(streakDialog.getByText("Streak Society", { exact: true })).toBeVisible();
  await expect(streakDialog.getByRole("button", { name: "VIEW LIST" })).toBeVisible();
  await expect(streakDialog.getByRole("button", { name: "VIEW MORE" })).toBeVisible();

  await streakDialog.getByRole("button", { name: "VIEW LIST" }).click();
  await expect(
    page.locator('[aria-live="polite"]').getByText("Friends & Social — Coming Soon"),
  ).toBeVisible();
  await streakDialog.getByRole("button", { name: "VIEW MORE" }).click();
  await expect(
    page.locator('[aria-live="polite"]').getByText("Streak Society — Coming Soon"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Gems 500" }).hover();
  await expect(page.getByRole("dialog", { name: "Gems details" })).toBeVisible();
  await expect(page.getByText("Mocked gem balance")).toBeVisible();

  await page.getByRole("button", { name: "Course language" }).click();
  await expect(page.getByRole("dialog", { name: "Course switcher" })).toBeVisible();
  await expect(
    page.getByRole("dialog", { name: "Course switcher" }).getByText("More Languages — Coming Soon"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Hearts 5 of 5" }).click();
  await expect(page.getByRole("dialog", { name: "Hearts details" })).toBeVisible();
  await expect(page.getByText("5/5 hearts")).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/learn");
  await page.getByRole("button", { name: "Streak 1" }).click();
  await expect(page.getByRole("dialog", { name: "Streak details" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("updates the daily XP goal from settings and persists it", async ({ page, request }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Daily goal" })).toBeVisible();
  await page.getByRole("button", { name: "30 XP" }).click();
  await page.getByRole("button", { name: "Save daily goal" }).click();
  await expect(page.getByText("Daily XP goal updated")).toBeVisible();

  const stats = await fetchLearnerStats(request);
  expect(stats.daily_xp_goal).toBe(30);

  await page.reload();
  await expect(page.getByText("30 / 30 XP today")).toBeVisible();
});

test("loads profile, leaderboard, and settings from live APIs", async ({ page }) => {
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Demo Learner" })).toBeVisible();
  await expect(page.getByText("Full Badges System — Coming Soon")).toBeVisible();

  await page.goto("/leaderboard");
  await expect(page.getByRole("heading", { name: "Bronze League" })).toBeVisible();
  await expect(page.getByText("Demo Learner")).toBeVisible();
  await expect(page.getByText("Friends & Social — Coming Soon")).toBeVisible();

  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Preferences" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("heading", { name: "Daily goal" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Sound effects" })).toBeVisible();
  await expect(page.getByLabel("Dark mode")).toHaveValue("off");
});

test("toggles dark mode, opens the MORE flyout, and resets demo progress", async ({
  page,
  request,
}) => {
  await page.goto("/settings");
  await expect(page.getByLabel("Dark mode")).toHaveValue("off");
  await page.getByLabel("Dark mode").selectOption("on");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect
    .poll(async () => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
    .toBe("rgb(19, 31, 36)");

  await page.goto("/learn");
  await page.getByRole("button", { name: "More" }).click();
  const moreMenu = page.getByRole("menu", { name: "More options" });
  await expect(moreMenu).toBeVisible();
  await expect(moreMenu.getByRole("menuitem", { name: "Duolingo English Test" })).toBeVisible();
  await expect(moreMenu.getByRole("menuitem", { name: "Podcast" })).toBeVisible();
  await expect(moreMenu.getByRole("menuitem", { name: "Settings" })).toBeVisible();
  await expect(moreMenu.getByRole("menuitem", { name: "Help" })).toBeVisible();

  await page.goto("/settings");
  await page.getByRole("button", { name: "Reset demo progress" }).click();
  const resetDialog = page.getByRole("dialog", { name: "Reset demo progress" });
  await expect(resetDialog).toBeVisible();
  await resetDialog.getByRole("button", { name: "Reset demo progress" }).click();
  await expect(page.getByText("Demo progress reset!")).toBeVisible();

  const statsResponse = await request.get(`${E2E_API_ORIGIN}/api/v1/me/stats`);
  const stats = (await statsResponse.json()) as {
    total_xp: number;
    hearts: number;
    daily_xp_goal: number;
  };
  expect(stats.total_xp).toBe(30);
  expect(stats.hearts).toBe(5);
  expect(stats.daily_xp_goal).toBe(20);

  await page.getByLabel("Dark mode").selectOption("off");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});
