import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Turnstile } from '@marsidev/react-turnstile';
import type { TurnstileInstance } from '@marsidev/react-turnstile';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';

const CF_SITE_KEY = import.meta.env.VITE_CF_SITE_KEY ?? '';

type AuthTab = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  defaultTab?: AuthTab;
  onClose: () => void;
}

export function AuthModal({ open, defaultTab = 'login', onClose }: AuthModalProps) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const turnstileRef = useRef<TurnstileInstance | null>(null);

  const [tab, setTab] = useState<AuthTab>(defaultTab);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('demo@secacademy.io');
  const [password, setPassword] = useState('demo1234');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!open) {
    return null;
  }

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');

    if (!turnstileToken) {
      setError('Please complete the security check.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login(email, password, turnstileToken);
      onClose();
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to login');
      turnstileRef.current?.reset();
      setTurnstileToken('');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegisterSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');

    if (!turnstileToken) {
      setError('Please complete the security check.');
      return;
    }

    setIsSubmitting(true);

    try {
      await register(username, email, password, turnstileToken);
      onClose();
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to register');
      turnstileRef.current?.reset();
      setTurnstileToken('');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className='fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm'
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role='dialog'
      aria-modal='true'
    >
      <Card className='w-full max-w-md bg-surface'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle className='font-heading text-2xl'>
              {tab === 'login' ? 'Login to SecAcademy' : 'Create SecAcademy Account'}
            </CardTitle>
            <button
              type='button'
              onClick={onClose}
              className='rounded-md p-1 text-muted transition-colors hover:text-text'
              aria-label='Close modal'
            >
              <svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1='18' y1='6' x2='6' y2='18'></line><line x1='6' y1='6' x2='18' y2='18'></line></svg>
            </button>
          </div>

          <div className='mt-4 flex gap-2'>
            <button
              type='button'
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                tab === 'login'
                  ? 'bg-accent-lime text-[#3e6600]'
                  : 'bg-surface2 text-muted hover:text-text'
              }`}
            >
              Login
            </button>
            <button
              type='button'
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                tab === 'register'
                  ? 'bg-accent-lime text-[#3e6600]'
                  : 'bg-surface2 text-muted hover:text-text'
              }`}
            >
              Register
            </button>
          </div>
        </CardHeader>

        <CardContent>
          {tab === 'login' ? (
            <form className='space-y-4' onSubmit={handleLoginSubmit}>
              <label className='block text-sm'>
                <span className='mb-1 block text-muted'>Email</span>
                <input
                  className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2 text-text outline-none focus:border-accent-cyan'
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type='email'
                  required
                />
              </label>

              <label className='block text-sm'>
                <span className='mb-1 block text-muted'>Password</span>
                <input
                  className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2 text-text outline-none focus:border-accent-cyan'
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type='password'
                  required
                />
              </label>

              {error ? <p className='text-sm text-accent-orange'>{error}</p> : null}

              {CF_SITE_KEY ? (
                <Turnstile
                  ref={turnstileRef}
                  siteKey={CF_SITE_KEY}
                  onSuccess={(token) => setTurnstileToken(token)}
                />
              ) : null}

              <Button className='w-full' type='submit' disabled={isSubmitting}>
                {isSubmitting ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          ) : (
            <form className='space-y-4' onSubmit={handleRegisterSubmit}>
              <label className='block text-sm'>
                <span className='mb-1 block text-muted'>Username</span>
                <input
                  className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2 text-text outline-none focus:border-accent-cyan'
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  type='text'
                  required
                />
              </label>

              <label className='block text-sm'>
                <span className='mb-1 block text-muted'>Email</span>
                <input
                  className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2 text-text outline-none focus:border-accent-cyan'
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type='email'
                  required
                />
              </label>

              <label className='block text-sm'>
                <span className='mb-1 block text-muted'>Password</span>
                <input
                  className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2 text-text outline-none focus:border-accent-cyan'
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type='password'
                  required
                />
              </label>

              {error ? <p className='text-sm text-accent-orange'>{error}</p> : null}

              {CF_SITE_KEY ? (
                <Turnstile
                  ref={turnstileRef}
                  siteKey={CF_SITE_KEY}
                  onSuccess={(token) => setTurnstileToken(token)}
                />
              ) : null}

              <Button className='w-full' type='submit' disabled={isSubmitting}>
                {isSubmitting ? 'Creating account...' : 'Register'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
