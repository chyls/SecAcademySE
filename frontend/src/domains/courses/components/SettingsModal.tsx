import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { changePasswordApi } from '@/infrastructure/api/authApi';
import { useAuth } from '@/hooks/useAuth';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { token } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [message, setMessage] = useState('');

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!token) {
      setMessage('You are not authenticated');
      return;
    }

    try {
      const response = await changePasswordApi(token, currentPassword, nextPassword);
      setMessage(response.message);
      setCurrentPassword('');
      setNextPassword('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to update password');
    }
  }

  return (
    <div className='fixed inset-0 z-50 grid place-items-center bg-black/50 p-4'>
      <div className='w-full max-w-md rounded-xl border border-white/10 bg-surface p-5'>
        <h3 className='font-heading text-xl'>Settings</h3>
        <p className='mt-1 text-sm text-muted'>Change account password</p>

        <form className='mt-4 space-y-3' onSubmit={handleSubmit}>
          <input
            className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2'
            type='password'
            placeholder='Current password'
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
          <input
            className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2'
            type='password'
            placeholder='New password'
            value={nextPassword}
            onChange={(event) => setNextPassword(event.target.value)}
            required
          />
          {message ? <p className='text-sm text-accent-cyan'>{message}</p> : null}
          <div className='flex justify-end gap-2'>
            <Button type='button' variant='outline' onClick={onClose}>
              Close
            </Button>
            <Button type='submit'>Save</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
