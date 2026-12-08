import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { updateMeApi } from '@/infrastructure/api/authApi';
import { useAuth } from '@/hooks/useAuth';

export function EditProfileForm() {
  const { token, user, refreshUser } = useAuth();

  const [username, setUsername] = useState(user?.username ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatarInitial, setAvatarInitial] = useState(user?.avatarInitial ?? '');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!token) {
      setMessage('You are not authenticated');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      await updateMeApi(token, {
        username,
        bio,
        avatarInitial,
      });
      await refreshUser();
      setMessage('Profile updated successfully');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className='space-y-4 rounded-xl border border-white/10 bg-surface p-5' onSubmit={handleSubmit}>
      <h2 className='font-heading text-xl'>Edit Profile</h2>
      <label className='block'>
        <span className='mb-1 block text-sm text-muted'>Username</span>
        <input
          className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2'
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />
      </label>
      <label className='block'>
        <span className='mb-1 block text-sm text-muted'>Avatar Initial</span>
        <input
          className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2'
          value={avatarInitial}
          onChange={(event) => setAvatarInitial(event.target.value.slice(0, 1).toUpperCase())}
          maxLength={1}
          required
        />
      </label>
      <label className='block'>
        <span className='mb-1 block text-sm text-muted'>Bio</span>
        <textarea
          className='w-full rounded-lg border border-white/10 bg-surface2 px-3 py-2'
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          rows={4}
        />
      </label>
      {message ? <p className='text-sm text-accent-cyan'>{message}</p> : null}
      <Button type='submit' disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save Profile'}
      </Button>
    </form>
  );
}
