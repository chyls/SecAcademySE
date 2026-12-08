import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { changePasswordApi } from '@/infrastructure/api/authApi';
import { useAuth } from '@/hooks/useAuth';

export function ChangePasswordForm() {
  const { token } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!token) {
      setMessage('You are not authenticated');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const response = await changePasswordApi(token, currentPassword, nextPassword);
      setMessage(response.message);
      setCurrentPassword('');
      setNextPassword('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to update password');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className='space-y-4 rounded-xl border border-white/10 bg-surface p-5' onSubmit={handleSubmit}>
      <h2 className='font-heading text-xl'>Change Password</h2>
      <label className='block'>
        <span className='mb-1 block text-sm text-muted'>Current Password</span>
        <input
          className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2'
          type='password'
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
        />
      </label>
      <label className='block'>
        <span className='mb-1 block text-sm text-muted'>New Password</span>
        <input
          className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2'
          type='password'
          value={nextPassword}
          onChange={(event) => setNextPassword(event.target.value)}
          required
        />
      </label>
      {message ? <p className='text-sm text-accent-cyan'>{message}</p> : null}
      <Button type='submit' disabled={isSubmitting}>
        {isSubmitting ? 'Updating...' : 'Update Password'}
      </Button>
    </form>
  );
}
