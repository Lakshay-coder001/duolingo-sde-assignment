import { expect, test, type Page } from "@playwright/test";

import { E2E_API_ORIGIN } from "./e2e-env";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 800, height: 900 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-375", width: 375, height: 812 },
] as const;

const ROUTES = ["/learn", "/leaderboard", "/profile", "/settings"] as const;

/**
 * Assert the document has no horizontal overflow at the current viewport.
 */
async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
}

/**
 * Measure the pixel gap between the mobile stats bar and a sticky page header.
 */
async function measureStickyGap(page: Page): Promise<number> {
  return page.evaluate(() => {
    const statsBar = document.querySelector("div.sticky.top-0");
    const stickyHeader = document.querySelector(".top-\\[58px\\]");
    if (!(statsBar instanceof HTMLElement) || !(stickyHeader instanceof HTMLElement)) {
      return 99;
    }
    return Math.round(
      stickyHeader.getBoundingClientRect().top - statsBar.getBoundingClientRect().bottom,
    );
  });
}

test("keeps MUST-HAVE routes free of horizontal overflow across viewports", async ({
  page,
  request,
}) => {
  const coursesResponse = await request.get(`${E2E_API_ORIGIN}/api/v1/courses`);
  const coursesPayload = (await coursesResponse.json()) as { courses: Array<{ id: number }> };
  const pathResponse = await request.get(
    `${E2E_API_ORIGIN}/api/v1/courses/${coursesPayload.courses[0].id}/path`,
  );
  const pathPayload = (await pathResponse.json()) as {
    units: Array<{ skills: Array<{ next_lesson_id: number | null; status: string }> }>;
  };
  const lessonId =
    pathPayload.units
      .flatMap((unit) => unit.skills)
      .find((skill) => skill.status === "available" && skill.next_lesson_id !== null)
      ?.next_lesson_id ?? null;
  expect(lessonId).not.toBeNull();

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator("main")).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
    await page.goto(`/lesson/${lessonId}`);
    await expect(page.getByRole("button", { name: "CHECK" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});

test("seals the mobile sticky gap under the stats bar on learn and leaderboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/learn");
  const pathHeader = page
    .getByRole("heading", { name: "Foundations" })
    .locator("xpath=ancestor::div[contains(@class,'sticky')][1]");
  await expect(pathHeader).toHaveClass(/top-\[58px\]/);
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const pathRoot = document.querySelector("[data-testid='learning-path-ready']");
        return pathRoot instanceof HTMLElement ? getComputedStyle(pathRoot).transform : "";
      }),
    )
    .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  await page.evaluate(() => window.scrollTo(0, 640));
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  expect(await measureStickyGap(page)).toBeLessThanOrEqual(1);

  await page.goto("/leaderboard");
  const leagueHeader = page
    .getByRole("heading", { name: "Bronze League" })
    .locator("xpath=ancestor::header[1]");
  await expect(leagueHeader).toHaveClass(/top-\[58px\]/);
  await page.evaluate(() => window.scrollTo(0, 640));
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
  expect(await measureStickyGap(page)).toBeLessThanOrEqual(1);
});
