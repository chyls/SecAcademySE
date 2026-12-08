import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { chatWithAssistantApi } from '@/infrastructure/api/aiApi';
import { completeLessonApi, getLessonPlanApi, getMyStatsApi } from '@/infrastructure/api/statsApi';
import { useAuth } from '@/hooks/useAuth';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type CourseMode = 'learn' | 'practice';

const defaultStarterCode = `function sanitizeUsername(input) {
  // TODO: fix this function so it only allows letters, numbers, and underscore.
  return input;
}

const userInput = "<script>alert('xss')</script>_neo";
console.log('Sanitized:', sanitizeUsername(userInput));`;

const learnTopics = [
  {
    title: 'Input Validation Basics',
    description:
      'Always validate input shape first. In JavaScript, pair regex validation with explicit length checks to reduce injection vectors.',
  },
  {
    title: 'Output Encoding',
    description:
      'When rendering untrusted values, encode before output. This blocks reflected and stored XSS payloads from executing in the browser.',
  },
  {
    title: 'Defensive Coding Pattern',
    description:
      'Prefer pure utility functions and explicit return values. Keep sanitization logic isolated and easy to unit test.',
  },
] as const;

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

function extractCodeBlock(markdown: string): string {
  const codeFence = markdown.match(/```(?:javascript|js)?\n([\s\S]*?)```/i);

  if (!codeFence || !codeFence[1]) {
    return markdown;
  }

  return codeFence[1].trim();
}

export function JavaScriptMvpCourse() {
  const { token } = useAuth();

  const [mode, setMode] = useState<CourseMode>('learn');
  const [code, setCode] = useState(defaultStarterCode);
  const [output, setOutput] = useState('Run your code to see output here.');
  const [isFixing, setIsFixing] = useState(false);
  const [fixNotes, setFixNotes] = useState('');
  const [error, setError] = useState('');
  const [learnRead, setLearnRead] = useState(false);
  const [practicePassed, setPracticePassed] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [xpLabel, setXpLabel] = useState('');
  const [completeError, setCompleteError] = useState('');

  const challengePrompt = useMemo(
    () =>
      `You are a secure JavaScript mentor.\n` +
      `Fix the following code with the SIMPLEST possible correct solution.\n` +
      `Do NOT over-engineer. Do NOT add unnecessary comments, extra functions, or logging.\n` +
      `Only change what is necessary to fix the security issue.\n` +
      `Return response in markdown with:\n` +
      `1) short explanation\n` +
      `2) one javascript code block only.\n\n` +
      code,
    [code]
  );

  useEffect(() => {
    if (!token) return;

    void getLessonPlanApi(token)
      .then((response) => {
        const item = response.items.find((entry) => entry.moduleSlug === 'javascript-mvp' && entry.lessonId === '1');
        setIsCompleted(Boolean(item?.completed));
      })
      .catch(() => setIsCompleted(false));
  }, [token]);

  function runCode(): void {
    const logs: string[] = [];

    const sandboxConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map((item) => formatRuntimeValue(item)).join(' '));
      },
    };

    try {
      const runner = new Function('console', '"use strict";\n' + code);
      runner(sandboxConsole);
      const finalOutput = logs.length > 0 ? logs.join('\n') : 'Execution finished. No console output.';
      setOutput(finalOutput);
      setError('');
      const passed = !finalOutput.includes("alert('xss')") && !finalOutput.includes('<script>') && finalOutput.includes('Sanitized:');
      setPracticePassed(passed);
    } catch (runtimeError) {
      const message = runtimeError instanceof Error ? runtimeError.message : 'Unknown runtime error';
      setOutput('Execution failed.');
      setError(message);
      setPracticePassed(false);
    }
  }

  async function fixCodeWithAi(): Promise<void> {
    if (!token) {
      setError('You must be logged in to use AI Code Fixer.');
      return;
    }

    setIsFixing(true);
    setError(''); 

    try {
      const response = await chatWithAssistantApi(token, [{ role: 'user', content: challengePrompt }]);
      const nextCode = extractCodeBlock(response.reply);
      setCode(nextCode);
      setFixNotes(response.reply);
      setPracticePassed(false);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'AI fixer failed');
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
      const completion = await completeLessonApi(token, { lessonId: '1', moduleSlug: 'javascript-mvp' });
      const stats = await getMyStatsApi(token);
      setIsCompleted(true);
      setXpLabel(
        completion.alreadyCompleted
          ? `Lesson already completed. Total XP: ${stats.xp.toLocaleString('en-US')}`
          : `+${completion.awardedXp.toLocaleString('en-US')} XP awarded. Total XP: ${stats.xp.toLocaleString('en-US')}`
      );
    } catch (err) {
      setCompleteError(err instanceof Error ? err.message : 'Failed to complete lesson');
    } finally {
      setIsCompleting(false);
    }
  }

  return (
    <section className='flex-1 p-6'>
      <Card className='border-white/10 bg-surface'>
        <CardHeader>
          <CardTitle className='font-heading text-3xl'>JavaScript Security Lab</CardTitle>
          <p className='text-sm text-muted'>Learn mode teaches concepts, Practice mode includes code runner + AI Code Fixer.</p>
        </CardHeader>
        <CardContent className='space-y-5'>
          <div className='flex flex-wrap items-center gap-2'>
            <Button
              type='button'
              className={mode === 'learn' ? '' : 'bg-surface2 text-muted'}
              onClick={() => setMode('learn')}
            >
              Learn Mode
            </Button>
            <Button
              type='button'
              className={mode === 'practice' ? '' : 'bg-surface2 text-muted'}
              onClick={() => setMode('practice')}
            >
              Practice Mode
            </Button>
            <Button
              type='button'
              variant='outline'
              disabled={isCompleting || (!isCompleted && (!learnRead || !practicePassed))}
              onClick={() => void handleCompleteLesson()}
            >
              {isCompleting ? 'Completing...' : isCompleted ? 'Completed' : 'Complete Lesson'}
            </Button>
          </div>
          {!isCompleted && (!learnRead || !practicePassed) ? (
            <p className='text-xs text-muted'>Mark Learn Mode as read and pass the Practice test to complete this lesson.</p>
          ) : null}

          {mode === 'learn' ? (
            <>
              <div className='grid gap-4 md:grid-cols-3'>
                {learnTopics.map((topic) => (
                  <Card key={topic.title} className='border-white/10 bg-[#151d28]'>
                    <CardHeader>
                      <CardTitle className='text-lg'>{topic.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className='text-sm text-muted'>{topic.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className='flex justify-end'>
                <Button type='button' variant='outline' onClick={() => setLearnRead(true)} disabled={learnRead}>
                  {learnRead ? 'Learn Mode Read' : 'Mark as Read'}
                </Button>
              </div>
            </>
          ) : (
            <div className='space-y-4'>
              <p className='text-sm text-muted'>
                Challenge: Fix `sanitizeUsername` so dangerous input is neutralized and only `[a-zA-Z0-9_]` is kept.
              </p>

              <textarea
                className='min-h-[280px] w-full rounded-xl border border-white/10 bg-[#0f1620] p-4 font-mono text-sm text-text outline-none focus:border-accent-cyan'
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />

              <div className='flex flex-wrap gap-2'>
                <Button type='button' onClick={runCode}>
                  Run JavaScript
                </Button>
                <Button type='button' variant='outline' onClick={() => setCode(defaultStarterCode)}>
                  Reset Code
                </Button>
                <Button type='button' variant='outline' onClick={() => void fixCodeWithAi()} disabled={isFixing}>
                  {isFixing ? 'Fixing...' : 'AI Code Fixer'}
                </Button>
              </div>

              <Card className='border-white/10 bg-[#101924]'>
                <CardHeader>
                  <CardTitle className='text-base'>Compiler Output</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className='max-h-52 overflow-auto rounded-lg bg-black/30 p-3 text-xs text-accent-cyan'>{output}</pre>
                  {error ? <p className='mt-2 text-sm text-accent-orange'>Error: {error}</p> : null}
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
                                  <code className={className} {...props}>
                                    {children}
                                  </code>
                                </pre>
                              );
                            }

                            return (
                              <code className='rounded bg-black/50 px-1 py-0.5 text-accent-cyan' {...props}>
                                {children}
                              </code>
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

              {practicePassed ? (
                <Badge variant='lime'>Practice Passed</Badge>
              ) : null}
            </div>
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
        </CardContent>
      </Card>
    </section>
  );
}
