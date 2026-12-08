export interface UserStats {
  xp: number;
  streak: number;
  lives: number;
  rank: number;
}

export interface LeaderboardItem {
  rank: number;
  userId: string;
  name: string;
  xp: number;
  avatarInitial: string;
}

export interface LeaderboardResponse {
  items: LeaderboardItem[];
}

export interface CourseProgressItem {
  moduleSlug: string;
  completedNodes: string[];
  currentNode: string;
}

export interface CourseProgressResponse {
  items: CourseProgressItem[];
}

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
