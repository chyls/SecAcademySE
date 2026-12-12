import { useState, type KeyboardEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LessonMarkdown } from '@/domains/courses/components/LessonMarkdown';
import type { ChallengeStep, CheckResult } from '@/shared/types/modules';

export interface ChallengeOutcome {
  passed: boolean;
  error?: string;
  results: CheckResult[];
  message?: string; // success text, e.g. "+150 XP"
}

interface ChallengePanelProps {
  step: ChallengeStep;
  code: string;
  outcome: ChallengeOutcome | null;
  isSubmitting: boolean;
  nextStepTitle: string | null;
  onCodeChange: (code: string) => void;
  onSubmit: () => void;
  onNext: () => void;
  showAnswer: boolean;
  onShowAnswer: () => void;
}

export function ChallengePanel({
  step,
  code,
  outcome,
  isSubmitting,
  nextStepTitle,
  onCodeChange,
  onSubmit,
  onNext,
  showAnswer,
  onShowAnswer,
}: ChallengePanelProps) {
  const [showHint, setShowHint] = useState(false);
  const isRevealed = step.status === 'revealed';
  const isSolved = step.status === 'solved';

  // Tab inserts two spaces instead of leaving the editor.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Tab' || event.shiftKey) return;
    event.preventDefault();
    const target = event.currentTarget;
    const { selectionStart, selectionEnd } = target;
    const next = code.slice(0, selectionStart) + '  ' + code.slice(selectionEnd);
    onCodeChange(next);
    requestAnimationFrame(() => target.setSelectionRange(selectionStart + 2, selectionStart + 2));
  }

  const resultsByName = new Map((outcome?.results ?? []).map((result) => [result.name, result]));

  return (
    <div className='space-y-5'>
      <Card className='border-white/10 bg-surface'>
        <CardHeader>
          <div className='flex flex-wrap items-center gap-2'>
            <Badge variant={step.boss ? 'orange' : 'default'}>{step.boss ? 'Boss challenge' : 'Code-Fixer'}</Badge>
            <Badge variant='lime'>+{step.xp} XP</Badge>
            {isSolved ? <Badge variant='lime'>Solved ✓</Badge> : null}
            {isRevealed ? <Badge variant='muted'>Answer revealed · no XP</Badge> : null}
          </div>
          <CardTitle className='font-heading text-2xl'>{step.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <LessonMarkdown>{step.scenario ?? ''}</LessonMarkdown>
        </CardContent>
      </Card>

      <Card className='border-white/10 bg-surface'>
        <CardHeader>
          <CardTitle className='text-base'>Your fix</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <textarea
            aria-label='Code editor'
            spellCheck={false}
            className='min-h-[200px] w-full resize-y rounded-xl border border-white/10 bg-[#0b111a] p-4 font-mono text-sm leading-6 text-text outline-none focus:border-accent-cyan'
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className='flex flex-wrap gap-2'>
            <Button type='button' onClick={onSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Checking your fix…' : 'Submit Fix'}
            </Button>
            <Button type='button' variant='outline' onClick={() => onCodeChange(step.starterCode ?? '')} disabled={isSubmitting}>
              Reset code
            </Button>
            {step.hint ? (
              <Button type='button' variant='ghost' onClick={() => setShowHint((value) => !value)}>
                {showHint ? 'Hide hint' : 'Show hint'}
              </Button>
            ) : null}
          </div>
          {showHint && step.hint ? (
            <p className='rounded-xl border border-accent-cyan/30 bg-accent-cyan/10 p-3 text-sm text-text'>💡 {step.hint}</p>
          ) : null}
        </CardContent>
      </Card>

      {outcome?.passed ? (
        <Card className='border-accent-lime/40 bg-accent-lime/10'>
          <CardContent className='flex flex-wrap items-center justify-between gap-3 p-5'>
            <div>
              <p className='font-heading text-lg font-semibold text-accent-lime'>All checks passed. The query is safe!</p>
              {outcome.message ? <p className='text-sm text-text/80'>{outcome.message}</p> : null}
            </div>
            <Button type='button' onClick={onNext}>
              {nextStepTitle ? `Next: ${nextStepTitle} →` : 'Back to module overview'}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className='border-white/10 bg-surface'>
        <CardHeader>
          <CardTitle className='text-base'>Checks</CardTitle>
          <p className='text-sm text-muted'>
            Your function runs against a real database, once normally and once per attack. Every check must pass.
          </p>
        </CardHeader>
        <CardContent>
          {outcome?.error ? <p className='mb-3 rounded-lg bg-accent-orange/10 p-3 font-mono text-sm text-accent-orange'>{outcome.error}</p> : null}
          <ul className='space-y-2'>
            {(step.checks ?? []).map((name) => {
              const result = resultsByName.get(name);
              return (
                <li key={name} className='flex gap-3 rounded-lg bg-black/20 px-3 py-2 text-sm'>
                  <span className={result ? (result.passed ? 'text-accent-lime' : 'text-accent-orange') : 'text-muted'}>
                    {result ? (result.passed ? '✓' : '✗') : '•'}
                  </span>
                  <span>
                    <span className='text-text'>{name}</span>
                    {result && !result.passed ? <span className='block text-muted'>{result.message}</span> : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      {step.solution && (isRevealed || isSolved) ? (
        showAnswer ? (
        <div id={`answer-${step.id}`}>
          <Card className={isRevealed ? 'border-accent-cyan/40 bg-[#0f1a24]' : 'border-white/10 bg-surface'}>
            <CardHeader>
              <CardTitle className='text-base'>{isRevealed ? 'The answer' : 'Model answer (for comparison)'}</CardTitle>
              {isRevealed ? (
                <p className='text-sm text-muted'>
                  No XP for this challenge, but the next step is unlocked. You can still paste the answer in and submit it to watch every check pass.
                </p>
              ) : null}
            </CardHeader>
            <CardContent className='space-y-4'>
              <pre className='overflow-x-auto rounded-xl border border-white/10 bg-[#0b111a] p-4 font-mono text-sm leading-6 text-accent-cyan'>
                {step.solution}
              </pre>
              {step.explanation ? <LessonMarkdown>{step.explanation}</LessonMarkdown> : null}
              {isRevealed ? (
                <Button type='button' variant='outline' onClick={() => onCodeChange(step.solution ?? '')}>
                  Copy answer into the editor
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </div>
        ) : (
          <Card className='border-white/10 bg-surface'>
            <CardContent className='flex flex-wrap items-center justify-between gap-3 p-5'>
              <p className='text-sm text-muted'>
                {isRevealed ? 'The answer is hidden. Show it only if you want to see it.' : 'Want to compare with the model answer?'}
              </p>
              <Button type='button' variant='outline' onClick={onShowAnswer}>
                {isRevealed ? 'Show the answer' : 'Show model answer'}
              </Button>
            </CardContent>
          </Card>
        )
      ) : null}
    </div>
  );
}
