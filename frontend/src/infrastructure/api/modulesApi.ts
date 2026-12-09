import { requestJson } from '@/infrastructure/api/httpClient';
import type {
  CompleteLessonResult,
  InteractiveModuleData,
  RevealChallengeResult,
  SubmitChallengeResult,
} from '@/shared/types/modules';

const stepPath = (slug: string, stepId: string) =>
  `/api/modules/${encodeURIComponent(slug)}/steps/${encodeURIComponent(stepId)}`;

export function getModuleApi(token: string, slug: string): Promise<InteractiveModuleData> {
  return requestJson<InteractiveModuleData>(`/api/modules/${encodeURIComponent(slug)}`, { token });
}

export function completeLessonStepApi(token: string, slug: string, stepId: string): Promise<CompleteLessonResult> {
  return requestJson<CompleteLessonResult>(`${stepPath(slug, stepId)}/complete`, { method: 'POST', token });
}

export function submitChallengeApi(token: string, slug: string, stepId: string, code: string): Promise<SubmitChallengeResult> {
  return requestJson<SubmitChallengeResult>(`${stepPath(slug, stepId)}/submit`, { method: 'POST', token, body: { code } });
}

export function revealChallengeApi(token: string, slug: string, stepId: string): Promise<RevealChallengeResult> {
  return requestJson<RevealChallengeResult>(`${stepPath(slug, stepId)}/reveal`, { method: 'POST', token });
}

// Tells the top bar (and anything else listening) to reload XP/streak.
export const STATS_CHANGED_EVENT = 'secacademy:stats-changed';
export function notifyStatsChanged(): void {
  window.dispatchEvent(new Event(STATS_CHANGED_EVENT));
}
