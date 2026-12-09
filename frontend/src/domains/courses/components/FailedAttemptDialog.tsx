import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import type { CheckResult } from '@/shared/types/modules';

interface FailedAttemptDialogProps {
  error?: string;
  results: CheckResult[];
  answerAlreadyShown: boolean;
  isRevealing: boolean;
  onTryAgain: () => void;
  onReveal: () => void;
}

// Shown after a "Submit Fix" that didn't pass every check.
export function FailedAttemptDialog({
  error,
  results,
  answerAlreadyShown,
  isRevealing,
  onTryAgain,
  onReveal,
}: FailedAttemptDialogProps) {
  const tryAgainRef = useRef<HTMLButtonElement>(null);
  const failed = results.filter((result) => !result.passed);

  useEffect(() => {
    tryAgainRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onTryAgain();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onTryAgain]);

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4' onClick={onTryAgain}>
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='failed-attempt-title'
        className='w-full max-w-lg rounded-2xl border border-accent-orange/40 bg-surface p-6 shadow-[0_0_60px_rgba(255,115,80,0.15)]'
        onClick={(event) => event.stopPropagation()}
      >
        <p className='text-xs font-bold tracking-[0.2em] text-accent-orange uppercase'>Not quite yet</p>
        <h2 id='failed-attempt-title' className='mt-2 font-heading text-2xl font-semibold'>
          {error ? 'Your code didn’t run' : `${failed.length} of ${results.length} checks failed`}
        </h2>

        {error ? (
          <p className='mt-3 rounded-lg bg-black/30 p-3 font-mono text-sm text-accent-orange'>{error}</p>
        ) : (
          <ul className='mt-4 space-y-2 text-sm'>
            {failed.slice(0, 3).map((result) => (
              <li key={result.name} className='rounded-lg bg-black/30 p-3'>
                <p className='font-semibold text-text'>✗ {result.name}</p>
                <p className='mt-1 text-muted'>{result.message}</p>
              </li>
            ))}
            {failed.length > 3 ? <li className='text-muted'>…and {failed.length - 3} more below the editor.</li> : null}
          </ul>
        )}

        <p className='mt-5 text-sm text-muted'>Do you want to try again, or see the answer?</p>
        <div className='mt-3 flex flex-wrap gap-3'>
          <Button ref={tryAgainRef} type='button' onClick={onTryAgain}>
            Try again
          </Button>
          <Button type='button' variant='outline' onClick={onReveal} disabled={isRevealing}>
            {isRevealing ? 'Revealing…' : answerAlreadyShown ? 'Show the answer' : 'Reveal answer'}
          </Button>
        </div>
        {!answerAlreadyShown ? (
          <p className='mt-3 text-xs text-muted'>
            Revealing the answer unlocks the next step, but you won’t earn XP for this challenge.
          </p>
        ) : null}
      </div>
    </div>
  );
}
