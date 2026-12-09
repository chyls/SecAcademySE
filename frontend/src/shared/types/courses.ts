export type ModuleNodeStatus = 'completed' | 'active' | 'locked' | 'boss';

export interface CourseModuleNode {
  id: string;
  title: string;
  status: ModuleNodeStatus;
}

export interface CourseModule {
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  objective: string;
  nodes: CourseModuleNode[];
  // true = lessons, challenges and progress come from the backend (/api/modules/:slug)
  available?: boolean;
}

export interface LessonPlanItem {
  lessonId: string;
  moduleSlug: string;
  completed: boolean;
}

export interface LessonPlanResponse {
  items: LessonPlanItem[];
}

export interface CompleteLessonResponse {
  alreadyCompleted: boolean;
  awardedXp: number;
  lessonId: string;
  moduleSlug: string;
  totalXp: number;
}
