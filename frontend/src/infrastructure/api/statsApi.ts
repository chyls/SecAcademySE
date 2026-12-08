import { requestJson } from '@/infrastructure/api/httpClient';
import type {
  CourseProgressResponse,
  LeaderboardResponse,
  UserStats,
} from '@/shared/types/dashboard';
import type { CompleteLessonResponse as CourseCompleteLessonResponse, LessonPlanResponse as CourseLessonPlanResponse } from '@/shared/types/courses';

export async function getMyStatsApi(token: string): Promise<UserStats> {
  return requestJson<UserStats>('/api/stats/me', { token });
}

export async function getLeaderboardApi(): Promise<LeaderboardResponse> {
  return requestJson<LeaderboardResponse>('/api/leaderboard');
}

export async function getCourseProgressApi(token: string): Promise<CourseProgressResponse> {
  return requestJson<CourseProgressResponse>('/api/course-progress', { token });
}

export async function getLessonPlanApi(token: string): Promise<CourseLessonPlanResponse> {
  const progress = await requestJson<CourseProgressResponse>('/api/course-progress', { token });

  return {
    items: progress.items.map((item) => ({
      lessonId: '1',
      moduleSlug: item.moduleSlug,
      completed: item.completedNodes.includes('lesson:1'),
    })),
  };
}

export async function completeLessonApi(
  token: string,
  payload: { lessonId: string; moduleSlug: string }
): Promise<CourseCompleteLessonResponse> {
  return requestJson<CourseCompleteLessonResponse>('/api/course-progress/complete-lesson', {
    body: payload,
    method: 'POST',
    token,
  });
}
