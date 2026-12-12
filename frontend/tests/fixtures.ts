import type { CourseListResponse, CoursePathResponse } from "@/types/course";
import type { LeaderboardResponse } from "@/types/leaderboard";
import type { ProfileResponse } from "@/types/profile";
import type { LearnerStats } from "@/types/stats";

export const COURSE_LIST_FIXTURE: CourseListResponse = {
  courses: [
    {
      id: 1,
      code: "spanish-basics",
      title: "Spanish",
      description: "Learn everyday Spanish through short, original lessons.",
      source_language: "English",
      target_language: "Spanish",
      is_active: true,
    },
  ],
};

export const COURSE_PATH_FIXTURE: CoursePathResponse = {
  course: COURSE_LIST_FIXTURE.courses[0],
  units: [
    {
      id: 1,
      code: "unit-1",
      title: "Unit 1",
      description: "Foundations",
      theme_color: "#58CC02",
      order_index: 1,
      skills: [
        {
          id: 11,
          code: "unit-1-greetings",
          title: "Greetings",
          description: "Say hello and goodbye.",
          icon_key: "hand-wave",
          order_index: 1,
          status: "completed",
          crowns: 1,
          completed_lessons: 3,
          total_lessons: 3,
          next_lesson_id: 101,
          lessons: [
            { id: 101, title: "Hello there", order_index: 1, xp_reward: 10, is_completed: true },
            { id: 102, title: "See you later", order_index: 2, xp_reward: 10, is_completed: true },
            {
              id: 103,
              title: "Nice to meet you",
              order_index: 3,
              xp_reward: 10,
              is_completed: true,
            },
          ],
        },
        {
          id: 12,
          code: "unit-1-food",
          title: "Food",
          description: "Order a snack.",
          icon_key: "coffee",
          order_index: 2,
          status: "available",
          crowns: 0,
          completed_lessons: 0,
          total_lessons: 2,
          next_lesson_id: 201,
          lessons: [
            {
              id: 201,
              title: "A coffee please",
              order_index: 1,
              xp_reward: 10,
              is_completed: false,
            },
            { id: 202, title: "The menu", order_index: 2, xp_reward: 10, is_completed: false },
          ],
        },
        {
          id: 13,
          code: "unit-2-family",
          title: "Family",
          description: "Talk about relatives.",
          icon_key: "heart",
          order_index: 1,
          status: "locked",
          crowns: 0,
          completed_lessons: 0,
          total_lessons: 3,
          next_lesson_id: null,
          lessons: [
            { id: 301, title: "My family", order_index: 1, xp_reward: 10, is_completed: false },
          ],
        },
      ],
    },
    {
      id: 2,
      code: "unit-2",
      title: "Unit 2",
      description: "Daily life",
      theme_color: "#1CB0F6",
      order_index: 2,
      skills: [
        {
          id: 14,
          code: "unit-2-travel",
          title: "Travel",
          description: "Find your way.",
          icon_key: "plane",
          order_index: 2,
          status: "locked",
          crowns: 0,
          completed_lessons: 0,
          total_lessons: 2,
          next_lesson_id: null,
          lessons: [
            { id: 401, title: "The station", order_index: 1, xp_reward: 10, is_completed: false },
          ],
        },
      ],
    },
    {
      id: 3,
      code: "unit-3",
      title: "Unit 3",
      description: "Around town",
      theme_color: "#FF9600",
      order_index: 3,
      skills: [
        {
          id: 16,
          code: "unit-3-places",
          title: "Places",
          description: "Name places in town.",
          icon_key: "map-pin",
          order_index: 1,
          status: "locked",
          crowns: 0,
          completed_lessons: 0,
          total_lessons: 3,
          next_lesson_id: null,
          lessons: [
            { id: 501, title: "The park", order_index: 1, xp_reward: 10, is_completed: false },
          ],
        },
      ],
    },
  ],
};

export const STATS_FIXTURE: LearnerStats = {
  total_xp: 30,
  current_streak: 1,
  longest_streak: 4,
  hearts: 3,
  max_hearts: 5,
  next_heart_in_seconds: 900,
  gems: 500,
  daily_xp_goal: 20,
  today_xp: 30,
};

export const LEADERBOARD_FIXTURE: LeaderboardResponse = {
  entries: [
    {
      rank: 1,
      user_id: 2,
      display_name: "Sofia Ruiz",
      username: "sofia_ruiz",
      avatar_color: "#FF4B4B",
      total_xp: 240,
      is_current_user: false,
    },
    {
      rank: 2,
      user_id: 3,
      display_name: "Mateo Alvarez",
      username: "mateo_alvarez",
      avatar_color: "#1CB0F6",
      total_xp: 180,
      is_current_user: false,
    },
    {
      rank: 3,
      user_id: 4,
      display_name: "Lina Chen",
      username: "lina_chen",
      avatar_color: "#FFC800",
      total_xp: 90,
      is_current_user: false,
    },
    {
      rank: 4,
      user_id: 1,
      display_name: "Demo Learner",
      username: "demo_learner",
      avatar_color: "#58CC02",
      total_xp: 30,
      is_current_user: true,
    },
  ],
};

export const PROFILE_FIXTURE: ProfileResponse = {
  user: {
    id: 1,
    username: "demo_learner",
    display_name: "Demo Learner",
    avatar_color: "#58CC02",
    created_at: "2026-03-12T00:00:00Z",
  },
  stats: STATS_FIXTURE,
  completed_skills_count: 1,
  total_lessons_completed: 3,
  milestones: [
    {
      id: "first-lesson",
      title: "First Lesson",
      description: "Complete your first lesson.",
      achieved: true,
    },
    {
      id: "first-skill",
      title: "Skill Complete",
      description: "Finish every lesson in a skill.",
      achieved: true,
    },
    {
      id: "streak-started",
      title: "Streak Started",
      description: "Practice on a UTC activity day.",
      achieved: true,
    },
    {
      id: "xp-collector",
      title: "XP Collector",
      description: "Earn 30 XP.",
      achieved: true,
    },
    {
      id: "daily-goal",
      title: "Daily Goal",
      description: "Reach today's XP goal.",
      achieved: true,
    },
  ],
};

/**
 * Build a fetch mock that routes Stage 4 API URLs to fixture payloads.
 */
export function mockApiFetch(overrides?: {
  stats?: LearnerStats;
  pathError?: boolean;
  practicedStats?: LearnerStats;
  goalStats?: LearnerStats;
  profile?: ProfileResponse;
  profileError?: boolean;
  leaderboardError?: boolean;
  settingsError?: boolean;
  pathDelayMs?: number;
}): typeof fetch {
  let currentStats = { ...(overrides?.stats ?? STATS_FIXTURE) };

  return viFetch(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    if (url.includes("/api/v1/courses/") && url.includes("/path")) {
      if (overrides?.pathDelayMs) {
        await new Promise((resolve) => {
          window.setTimeout(resolve, overrides.pathDelayMs);
        });
      }
      if (overrides?.pathError) {
        return jsonResponse({ detail: "path down", code: "HTTP_ERROR" }, 500);
      }
      return jsonResponse(COURSE_PATH_FIXTURE, 200);
    }
    if (url.endsWith("/api/v1/courses")) {
      return jsonResponse(COURSE_LIST_FIXTURE, 200);
    }
    if (url.includes("/api/v1/hearts/practice") && method === "POST") {
      currentStats = overrides?.practicedStats ?? {
        ...currentStats,
        hearts: Math.min(currentStats.max_hearts, currentStats.hearts + 1),
        next_heart_in_seconds: 1800,
      };
      return jsonResponse(currentStats, 200);
    }
    if (url.includes("/api/v1/me/reset") && method === "POST") {
      currentStats = {
        total_xp: 30,
        current_streak: 1,
        longest_streak: 1,
        hearts: 5,
        max_hearts: 5,
        next_heart_in_seconds: null,
        gems: 500,
        daily_xp_goal: 20,
        today_xp: 30,
      };
      return jsonResponse(currentStats, 200);
    }
    if (url.includes("/api/v1/me/goal") && method === "PATCH") {
      const parsed = init?.body
        ? (JSON.parse(String(init.body)) as { daily_xp_goal?: number })
        : {};
      currentStats = overrides?.goalStats ?? {
        ...currentStats,
        daily_xp_goal: parsed.daily_xp_goal ?? currentStats.daily_xp_goal,
      };
      return jsonResponse(currentStats, 200);
    }
    if (url.includes("/api/v1/me/stats")) {
      if (overrides?.settingsError) {
        return jsonResponse({ detail: "stats down", code: "HTTP_ERROR" }, 500);
      }
      return jsonResponse(currentStats, 200);
    }
    if (url.includes("/api/v1/profile")) {
      if (overrides?.profileError) {
        return jsonResponse({ detail: "profile down", code: "HTTP_ERROR" }, 500);
      }
      return jsonResponse(overrides?.profile ?? PROFILE_FIXTURE, 200);
    }
    if (url.includes("/api/v1/leaderboard")) {
      if (overrides?.leaderboardError) {
        return jsonResponse({ detail: "leaderboard down", code: "HTTP_ERROR" }, 500);
      }
      return jsonResponse(LEADERBOARD_FIXTURE, 200);
    }
    return jsonResponse({ detail: "missing", code: "NOT_FOUND" }, 404);
  });
}

function viFetch(handler: (input: RequestInfo | URL) => Promise<Response>): typeof fetch {
  return handler as typeof fetch;
}

function jsonResponse(payload: unknown, status: number): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as Response;
}
