import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ChallengePanel, type ChallengeOutcome } from '@/domains/courses/components/ChallengePanel';
import { FailedAttemptDialog } from '@/domains/courses/components/FailedAttemptDialog';
import { LessonMarkdown } from '@/domains/courses/components/LessonMarkdown';
import { useAuth } from '@/hooks/useAuth';
import {
  completeLessonStepApi,
  getModuleApi,
  notifyStatsChanged,
  revealChallengeApi,
  submitChallengeApi,
} from '@/infrastructure/api/modulesApi';
import type { InteractiveModuleData, ModuleProgress, ModuleStep } from '@/shared/types/modules';

interface InteractiveModuleProps {
  slug: string;
  onProgressChange?: (progress: ModuleProgress) => void;
}

const isStepDone = (step: ModuleStep) => step.status === 'completed' || step.status === 'solved' || step.status === 'revealed';

function firstOpenStepId(module: InteractiveModuleData): string {
  const open = module.steps.find((step) => step.status === 'available');
  return (open ?? module.steps[module.steps.length - 1]).id;
}

function stepIcon(step: ModuleStep): string {
  if (step.status === 'locked') return '🔒';
  if (step.status === 'revealed') return '👁';
  if (isStepDone(step)) return '✓';
  if (step.boss) return '🏆';
  return step.type === 'lesson' ? '📖' : '⌨';
}

// A module whose lessons, challenges and progress all come from the backend.
export function InteractiveModule({ slug, onProgressChange }: InteractiveModuleProps) {
  const { token } = useAuth();
  const [module, setModule] = useState<InteractiveModuleData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [codeByStep, setCodeByStep] = useState<Record<string, string>>({});
  const [outcomeByStep, setOutcomeByStep] = useState<Record<string, ChallengeOutcome>>({});
  const [lessonNotice, setLessonNotice] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<'lesson' | 'submit' | 'reveal' | null>(null);
  const [actionError, setActionError] = useState('');
  const [failedPrompt, setFailedPrompt] = useState<ChallengeOutcome | null>(null);
  const [answerOpenByStep, setAnswerOpenByStep] = useState<Record<string, boolean>>({});

  const closeFailedPrompt = useCallback(() => setFailedPrompt(null), []);

  const applyModule = useCallback(
    (next: InteractiveModuleData) => {
      setModule(next);
      onProgressChange?.(next.progress);
    },
    [onProgressChange]
  );

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getModuleApi(token, slug)
      .then((data) => {
        if (cancelled) return;
        applyModule(data);
        setSelectedId((current) => current ?? firstOpenStepId(data));
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Could not load this module');
      });
    return () => {
      cancelled = true;
    };
  }, [token, slug, applyModule]);

  const selectedIndex = useMemo(
    () => (module && selectedId ? module.steps.findIndex((step) => step.id === selectedId) : -1),
    [module, selectedId]
  );
  const step = module && selectedIndex >= 0 ? module.steps[selectedIndex] : null;
  const nextStep = module && selectedIndex >= 0 ? module.steps[selectedIndex + 1] ?? null : null;

  function selectStep(id: string) {
    setSelectedId(id);
    setActionError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goNext() {
    if (nextStep) selectStep(nextStep.id);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const codeFor = (target: ModuleStep) =>
    codeByStep[target.id] ?? (target.type === 'challenge' ? target.starterCode ?? '' : '');

  async function completeLesson() {
    if (!token || !step) return;
    setBusy('lesson');
    setActionError('');
    try {
      const result = await completeLessonStepApi(token, slug, step.id);
      applyModule(result.module);
      notifyStatsChanged();
      setLessonNotice((notices) => ({
        ...notices,
        [step.id]: result.alreadyCompleted ? 'Already completed.' : `+${result.awardedXp} XP`,
      }));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not complete the lesson');
    } finally {
      setBusy(null);
    }
  }

  async function submitFix() {
    if (!token || !step || step.type !== 'challenge') return;
    setBusy('submit');
    setActionError('');
    try {
      const result = await submitChallengeApi(token, slug, step.id, codeFor(step));
      applyModule(result.module);
      notifyStatsChanged();
      let message: string | undefined;
      if (result.passed) {
        message = result.awardedXp > 0
          ? `+${result.awardedXp} XP earned.`
          : result.answerWasRevealed
            ? 'No XP this time because the answer was revealed, but now you know how to fix it.'
            : 'You already solved this one, so no extra XP.';
      }
      const outcome: ChallengeOutcome = { passed: result.passed, error: result.error, results: result.results, message };
      setOutcomeByStep((outcomes) => ({ ...outcomes, [step.id]: outcome }));
      if (!result.passed) setFailedPrompt(outcome);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not check your fix');
    } finally {
      setBusy(null);
    }
  }

  // Opening an answer only ever happens from a click. Scrolls to it once it's rendered.
  function openAnswer(stepId: string) {
    setAnswerOpenByStep((open) => ({ ...open, [stepId]: true }));
    setTimeout(() => document.getElementById(`answer-${stepId}`)?.scrollIntoView({ behavior: 'smooth' }), 50);
  }

  async function revealAnswer() {
    if (!token || !step || step.type !== 'challenge') return;
    if (step.status === 'revealed' || step.status === 'solved') {
      setFailedPrompt(null);
      openAnswer(step.id);
      return;
    }
    setBusy('reveal');
    setActionError('');
    try {
      const result = await revealChallengeApi(token, slug, step.id);
      applyModule(result.module);
      notifyStatsChanged();
      setFailedPrompt(null);
      openAnswer(step.id);
    } catch (error) {
      setFailedPrompt(null);
      setActionError(error instanceof Error ? error.message : 'Could not reveal the answer');
    } finally {
      setBusy(null);
    }
  }

  if (loadError) {
    return (
      <section className='flex-1 p-6'>
        <Card className='mx-auto max-w-[980px] border-accent-orange/40 bg-accent-orange/10'>
          <CardContent className='p-6'>
            <p className='font-semibold text-accent-orange'>Couldn’t load this module: {loadError}</p>
            <p className='mt-2 text-sm text-muted'>Check that the backend is running (npm run dev) and refresh the page.</p>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (!module || !step) {
    return (
      <section className='flex-1 p-6'>
        <p className='mx-auto max-w-[980px] text-muted'>Loading module…</p>
      </section>
    );
  }

  const percent = Math.round((module.progress.done / module.progress.total) * 100);

  return (
    <section className='relative flex-1 overflow-hidden p-6'>
      <div className='pointer-events-none absolute inset-0'>
        <div className='absolute top-0 right-0 h-[22rem] w-[22rem] rounded-full bg-accent-cyan/10 blur-[90px]' />
        <div className='absolute bottom-0 left-10 h-[18rem] w-[18rem] rounded-full bg-accent-lime/10 blur-[80px]' />
      </div>

      <div className='relative mx-auto flex w-full max-w-[980px] flex-col gap-5'>
        <Card className='border-white/10 bg-[linear-gradient(120deg,#1b2028_0%,#15202f_100%)]'>
          <CardHeader>
            <div className='flex flex-wrap items-center gap-2'>
              <Badge>{module.subtitle}</Badge>
              <Badge variant={percent === 100 ? 'lime' : 'muted'}>
                {percent === 100 ? 'Module complete' : `${module.progress.done}/${module.progress.total} steps done`}
              </Badge>
              <Badge variant='lime'>
                {module.progress.xpEarned} / {module.progress.xpAvailable} XP
              </Badge>
            </div>
            <CardTitle className='font-heading text-4xl'>{module.title}</CardTitle>
            <p className='text-sm text-muted'>{module.objective}</p>
          </CardHeader>
          <CardContent className='space-y-4'>
            <Progress value={percent} className='h-2' />
            <ol className='flex flex-wrap gap-2'>
              {module.steps.map((item, index) => {
                const active = item.id === step.id;
                const locked = item.status === 'locked';
                return (
                  <li key={item.id}>
                    <button
                      type='button'
                      disabled={locked}
                      onClick={() => selectStep(item.id)}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-accent-cyan bg-accent-cyan/15 text-accent-cyan'
                          : locked
                            ? 'cursor-not-allowed border-white/10 text-muted/60'
                            : isStepDone(item)
                              ? 'border-accent-lime/40 text-accent-lime hover:bg-accent-lime/10'
                              : 'border-white/20 text-text hover:bg-white/5'
                      }`}
                      title={locked ? 'Finish the previous steps to unlock' : item.title}
                    >
                      <span aria-hidden>{stepIcon(item)}</span>
                      <span>
                        {index + 1}. {item.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>

        {actionError ? (
          <Card className='border-accent-orange/40 bg-accent-orange/10'>
            <CardContent className='p-4'>
              <p className='text-sm font-semibold text-accent-orange'>{actionError}</p>
            </CardContent>
          </Card>
        ) : null}

        {step.type === 'lesson' ? (
          <Card className='border-white/10 bg-surface'>
            <CardHeader>
              <div className='flex flex-wrap items-center gap-2'>
                <Badge>Lesson</Badge>
                <Badge variant='lime'>+{step.xp} XP</Badge>
              </div>
              <CardTitle className='font-heading text-2xl'>{step.title}</CardTitle>
            </CardHeader>
            <CardContent className='space-y-6'>
              <LessonMarkdown>{step.body ?? ''}</LessonMarkdown>
              <div className='flex flex-wrap items-center gap-3 border-t border-white/10 pt-5'>
                {isStepDone(step) ? (
                  <>
                    <Badge variant='lime'>Completed ✓</Badge>
                    {lessonNotice[step.id] ? <span className='text-sm text-accent-lime'>{lessonNotice[step.id]}</span> : null}
                    {nextStep ? (
                      <Button type='button' onClick={goNext}>
                        Next: {nextStep.title} →
                      </Button>
                    ) : null}
                  </>
                ) : (
                  <Button type='button' onClick={() => void completeLesson()} disabled={busy === 'lesson'}>
                    {busy === 'lesson' ? 'Saving…' : `Mark as complete · +${step.xp} XP`}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <ChallengePanel
            step={step}
            code={codeFor(step)}
            outcome={outcomeByStep[step.id] ?? null}
            isSubmitting={busy === 'submit'}
            nextStepTitle={nextStep ? nextStep.title : null}
            onCodeChange={(code) => setCodeByStep((codes) => ({ ...codes, [step.id]: code }))}
            onSubmit={() => void submitFix()}
            onNext={goNext}
            showAnswer={Boolean(answerOpenByStep[step.id])}
            onShowAnswer={() => openAnswer(step.id)}
          />
        )}
      </div>

      {failedPrompt && step.type === 'challenge' ? (
        <FailedAttemptDialog
          error={failedPrompt.error}
          results={failedPrompt.results}
          answerAlreadyShown={step.status === 'revealed' || step.status === 'solved'}
          isRevealing={busy === 'reveal'}
          onTryAgain={closeFailedPrompt}
          onReveal={() => void revealAnswer()}
        />
      ) : null}
    </section>
  );
}
