import { apiGet } from "@/lib/api-client";
import { API_PATH_COURSES } from "@/lib/constants";
import { parseCourseList, parseCoursePath } from "@/lib/parse-course";
import type { CourseListResponse, CoursePathResponse } from "@/types/course";

/**
 * Load seeded courses from `GET /api/v1/courses`.
 */
export async function fetchCourses(): Promise<CourseListResponse> {
  return parseCourseList(await apiGet(API_PATH_COURSES));
}

/**
 * Load the learning path for one course from `GET /api/v1/courses/{id}/path`.
 */
export async function fetchCoursePath(courseId: number): Promise<CoursePathResponse> {
  return parseCoursePath(await apiGet(`${API_PATH_COURSES}/${courseId}/path`));
}

/**
 * Resolve the active seeded course, then load its learning path.
 *
 * @throws Error when no seeded course is available.
 */
export async function fetchActiveCoursePath(): Promise<CoursePathResponse> {
  const { courses } = await fetchCourses();
  const activeCourse = courses.find((course) => course.is_active) ?? courses[0];
  if (!activeCourse) {
    throw new Error("No seeded course is available.");
  }
  return fetchCoursePath(activeCourse.id);
}
