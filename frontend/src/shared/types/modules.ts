// Shapes returned by the backend's /api/modules routes.

export type StepStatus = 'locked' | 'available' | 'completed' | 'solved' | 'revealed';

interface StepBase {
  id: string;
  title: string;
  xp: number;
  boss: boolean;
  status: StepStatus;
  attempts: number;
  xpAwarded: number;
}

export interface LessonStep extends StepBase {
  type: 'lesson';
  body?: string; // missing while locked
}

export interface ChallengeStep extends StepBase {
  type: 'challenge';
  // all missing while locked
  scenario?: string;
  starterCode?: string;
  functionName?: string;
  hint?: string;
  checks?: string[];
  canReveal?: boolean;
  // only once revealed or solved
  solution?: string;
  explanation?: string;
}

export type ModuleStep = LessonStep | ChallengeStep;

export interface ModuleProgress {
  done: number;
  total: number;
  xpEarned: number;
  xpAvailable: number;
}

export interface InteractiveModuleData {
  slug: string;
  title: string;
  subtitle: string;
  objective: string;
  progress: ModuleProgress;
  steps: ModuleStep[];
}

export interface CheckResult {
  name: string;
  passed: boolean;
  message: string;
}

export interface CompleteLessonResult {
  alreadyCompleted: boolean;
  awardedXp: number;
  totalXp: number;
  module: InteractiveModuleData;
}

export interface SubmitChallengeResult {
  passed: boolean;
  error?: string;
  results: CheckResult[];
  awardedXp: number;
  alreadySolved: boolean;
  answerWasRevealed: boolean;
  totalXp: number;
  module: InteractiveModuleData;
}

export interface RevealChallengeResult {
  solution: string;
  explanation: string;
  module: InteractiveModuleData;
}
