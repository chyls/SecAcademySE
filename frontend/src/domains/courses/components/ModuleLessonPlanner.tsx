import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { chatWithAssistantApi } from '@/infrastructure/api/aiApi';
import { completeLessonApi, getLessonPlanApi, getMyStatsApi } from '@/infrastructure/api/statsApi';
import type { ModuleLessonPlan } from '@/domains/courses/data/lessonPlans';
import type { CourseModule } from '@/shared/types/courses';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type LessonTab = 'practice' | 'theory';
type ValidationStatus = 'idle' | 'success' | 'fail';

interface ModuleLessonPlannerProps {
  lessonPlan: ModuleLessonPlan;
  module: CourseModule;
}

function extractCodeBlock(markdown: string): string {
  const codeFence = markdown.match(/```(?:javascript|js)?\n([\s\S]*?)```/i);
  if (!codeFence || !codeFence[1]) {
    return markdown;
  }
  return codeFence[1].trim();
}

function formatRuntimeValue(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean' || value === null || value === undefined) {
    return String(value);
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '[unserializable value]';
  }
}

export function ModuleLessonPlanner({ lessonPlan, module }: ModuleLessonPlannerProps) {
  const { token } = useAuth();

  const [activeTab, setActiveTab] = useState<LessonTab>('theory');
  const [code, setCode] = useState(lessonPlan.starterCode);
  const [output, setOutput] = useState('Run your test/practice code to verify lesson understanding.');
  const [runtimeError, setRuntimeError] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);
  const [completeError, setCompleteError] = useState('');
  const [xpLabel, setXpLabel] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [validationStatus, setValidationStatus] = useState<ValidationStatus>('idle');
  const [isFixing, setIsFixing] = useState(false);
  const [fixNotes, setFixNotes] = useState('');
  const [theoryRead, setTheoryRead] = useState(false);

  const challengePrompt = useMemo(
    () =>
      `You are a secure coding mentor.\n` +
      `${lessonPlan.practicePrompt}\n` +
      `Fix the following code with the SIMPLEST possible correct solution.\n` +
      `Do NOT over-engineer. Do NOT add unnecessary comments, extra functions, or logging.\n` +
      `Only change what is necessary to fix the security issue.\n` +
      `Return response in markdown with:\n` +
      `1) short explanation\n` +
      `2) one javascript code block only.\n\n` +
      code,
    [lessonPlan.practicePrompt, code]
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    void getLessonPlanApi(token)
      .then((response) => {
        const item = response.items.find((entry) => entry.moduleSlug === module.slug && entry.lessonId === lessonPlan.lessonId);
        setIsCompleted(Boolean(item?.completed));
      })
      .catch(() => {
        setIsCompleted(false);
      });
  }, [lessonPlan.lessonId, module.slug, token]);

  function runPracticeCode(): void {
    const logs: string[] = [];

    const sandboxConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map((value) => formatRuntimeValue(value)).join(' '));
      },
    };

    try {
      const runner = new Function('console', '"use strict";\n' + code);
      runner(sandboxConsole);
      const finalOutput = logs.length > 0 ? logs.join('\n') : 'Execution finished. No console output.';
      setOutput(finalOutput);
      setRuntimeError('');
      const passed = lessonPlan.validateOutput(finalOutput);
      setValidationStatus(passed ? 'success' : 'fail');
    } catch (error) {
      setOutput('Execution failed.');
      setRuntimeError(error instanceof Error ? error.message : 'Unknown runtime error');
      setValidationStatus('idle');
    }
  }

  const summaryLabel = useMemo(() => {
    if (isCompleted) {
      return 'Lesson Completed';
    }

    return 'Lesson Pending';
  }, [isCompleted]);

  async function fixCodeWithAi(): Promise<void> {
    if (!token) {
      setCompleteError('You must be logged in to use AI Code Fixer.');
      return;
    }

    setIsFixing(true);
    setCompleteError('');

    try {
      const response = await chatWithAssistantApi(token, [{ role: 'user', content: challengePrompt }]);
      const nextCode = extractCodeBlock(response.reply);
      setCode(nextCode);
      setFixNotes(response.reply);
      setValidationStatus('idle');
    } catch (submitError) {
      setCompleteError(submitError instanceof Error ? submitError.message : 'AI fixer failed');
    } finally {
      setIsFixing(false);
    }
  }

  async function handleCompleteLesson(): Promise<void> {
    if (!token) {
      setCompleteError('You must be logged in to complete lesson.');
      return;
    }

    setIsCompleting(true);
    setCompleteError('');

    try {
      const completion = await completeLessonApi(token, {
        lessonId: lessonPlan.lessonId,
        moduleSlug: lessonPlan.moduleSlug,
      });

      const stats = await getMyStatsApi(token);
      setIsCompleted(true);
      setXpLabel(
        completion.alreadyCompleted
          ? `Lesson already completed. Total XP: ${stats.xp.toLocaleString('en-US')}`
          : `+${completion.awardedXp.toLocaleString('en-US')} XP awarded. Total XP: ${stats.xp.toLocaleString('en-US')}`
      );
    } catch (error) {
      setCompleteError(error instanceof Error ? error.message : 'Failed to complete lesson');
    } finally {
      setIsCompleting(false);
    }
  }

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
              <Badge variant={isCompleted ? 'lime' : 'muted'}>{summaryLabel}</Badge>
            </div>
            <CardTitle className='font-heading text-3xl'>{module.name} Lesson Planning</CardTitle>
            <p className='text-sm text-muted'>{module.objective}</p>
          </CardHeader>
          <CardContent className='flex flex-wrap gap-2'>
            <Button type='button' className={activeTab === 'theory' ? '' : 'bg-surface2 text-muted'} onClick={() => setActiveTab('theory')}>
              Theory
            </Button>
            <Button type='button' className={activeTab === 'practice' ? '' : 'bg-surface2 text-muted'} onClick={() => setActiveTab('practice')}>
              Test / Practice
            </Button>
            <Button
              type='button'
              variant='outline'
              disabled={isCompleting || (!isCompleted && (!theoryRead || validationStatus !== 'success'))}
              onClick={() => void handleCompleteLesson()}
            >
              {isCompleting ? 'Completing...' : isCompleted ? 'Completed' : 'Complete Lesson'}
            </Button>
            {!isCompleted && (!theoryRead || validationStatus !== 'success') ? (
              <p className='w-full text-xs text-muted'>
                Mark theory as read and pass the practice test to complete this lesson.
              </p>
            ) : null}
          </CardContent>
        </Card>

        {activeTab === 'theory' ? (
          <>
            <div className='grid gap-4 md:grid-cols-3'>
              {lessonPlan.theory.map((item) => (
                <Card key={item.title} className='border-white/10 bg-[#131b27]'>
                  <CardHeader>
                    <CardTitle className='text-lg'>{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className='text-sm text-muted'>{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className='flex justify-end'>
              <Button type='button' variant='outline' onClick={() => setTheoryRead(true)} disabled={theoryRead}>
                {theoryRead ? 'Theory Read' : 'Mark as Read'}
              </Button>
            </div>
          </>
        ) : (
          <Card className='border-white/10 bg-surface'>
            <CardHeader>
              <CardTitle className='text-xl'>Practice Runner</CardTitle>
              <p className='text-sm text-muted'>{lessonPlan.practicePrompt}</p>
            </CardHeader>
            <CardContent className='space-y-4'>
              <textarea
                className='min-h-[260px] w-full rounded-xl border border-white/10 bg-[#0f1620] p-4 font-mono text-sm text-text outline-none focus:border-accent-cyan'
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />

              <div className='flex flex-wrap gap-2'>
                <Button type='button' onClick={runPracticeCode}>
                  Run Test
                </Button>
                <Button type='button' variant='outline' onClick={() => setCode(lessonPlan.starterCode)}>
                  Reset Starter
                </Button>
                <Button type='button' variant='outline' onClick={() => void fixCodeWithAi()} disabled={isFixing}>
                  {isFixing ? 'Fixing...' : 'AI Code Fixer'}
                </Button>
              </div>

              <Card className='border-white/10 bg-[#101924]'>
                <CardHeader>
                  <CardTitle className='text-base'>Runner Output</CardTitle>
                  {validationStatus === 'success' ? (
                    <Badge variant='lime'>Validation Passed</Badge>
                  ) : validationStatus === 'fail' ? (
                    <Badge variant='muted'>Validation Failed — Try Again</Badge>
                  ) : null}
                </CardHeader>
                <CardContent>
                  <pre className='max-h-56 overflow-auto rounded-lg bg-black/30 p-3 text-xs text-accent-cyan'>{output}</pre>
                  {runtimeError ? <p className='mt-2 text-sm text-accent-orange'>Error: {runtimeError}</p> : null}
                </CardContent>
              </Card>

              {fixNotes ? (
                <Card className='border-white/10 bg-[#111c28]'>
                  <CardHeader>
                    <CardTitle className='text-base'>AI Fix Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='max-h-64 overflow-auto rounded-lg bg-black/30 p-3 text-xs text-muted'>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ className, children, ...props }) {
                            const isCodeBlock = className?.startsWith('language-') ?? false;
                            if (isCodeBlock) {
                              return (
                                <pre className='my-2 overflow-auto rounded-lg bg-black/50 p-3 text-accent-cyan'>
                                  <code className={className} {...props}>{children}</code>
                                </pre>
                              );
                            }
                            return (
                              <code className='rounded bg-black/50 px-1 py-0.5 text-accent-cyan' {...props}>{children}</code>
                            );
                          },
                        }}
                      >
                        {fixNotes}
                      </ReactMarkdown>
                    </div>
                  </CardContent>
                </Card>
              ) : null}
            </CardContent>
          </Card>
        )}

        {xpLabel ? (
          <Card className='border-accent-lime/40 bg-accent-lime/10'>
            <CardContent className='p-4'>
              <p className='text-sm font-semibold text-accent-lime'>{xpLabel}</p>
            </CardContent>
          </Card>
        ) : null}

        {completeError ? (
          <Card className='border-accent-orange/40 bg-accent-orange/10'>
            <CardContent className='p-4'>
              <p className='text-sm font-semibold text-accent-orange'>{completeError}</p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
