import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DashboardTopBar } from '@/domains/dashboard/components/DashboardTopBar';
import { ChangePasswordForm } from '@/domains/profile/components/ChangePasswordForm';
import { EditProfileForm } from '@/domains/profile/components/EditProfileForm';
import { ProfileSubscription } from '@/domains/profile/components/ProfileSubscription';
import { getMySubscriptionApi } from '@/infrastructure/api/subscriptionApi';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import type { CurrentPlan } from '@/shared/types/subscription';

function planLabel(plan: string): string {
  if (plan === 'starter') return 'Starter';
  if (plan === 'pro') return 'Pro';
  return 'Free';
}

export function ProfilePage() {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const [currentPlan, setCurrentPlan] = useState<CurrentPlan | null>(null);

  useEffect(() => {
    if (!token) return;
    getMySubscriptionApi(token)
      .then((data) => setCurrentPlan(data.currentPlan))
      .catch(() => setCurrentPlan(null));
  }, [token]);

  function handleLogout(): void {
    logout();
    navigate('/');
  }

  return (
    <main className='min-h-screen bg-bg'>
      <DashboardTopBar />
      <section className='mx-auto grid max-w-[1024px] gap-6 px-6 py-6 lg:grid-cols-[260px_1fr]'>
        <aside className='rounded-xl border border-white/10 bg-surface p-5'>
          <Avatar className='h-20 w-20 border-2 border-accent-green'>
            <AvatarFallback className='bg-accent-lime text-2xl text-[#3e6600]'>{user?.avatarInitial ?? 'U'}</AvatarFallback>
          </Avatar>
          <p className='mt-4 font-heading text-2xl'>{user?.username ?? 'Unknown'}</p>
          <p className='text-sm text-muted'>{user?.email ?? 'No email'}</p>
          <p className='mt-3 text-sm text-muted'>{user?.bio ?? ''}</p>
          <div className='mt-3'>
            {currentPlan ? (
              <Badge variant='lime'>{planLabel(currentPlan.plan)}</Badge>
            ) : (
              <Badge variant='muted'>Free</Badge>
            )}
          </div>
          <Button
            type='button'
            variant='outline'
            className='mt-6 w-full font-heading uppercase tracking-wide'
            onClick={handleLogout}
          >
            Logout
          </Button>
        </aside>

        <div className='space-y-6'>
          <ProfileSubscription />
          <EditProfileForm />
          <ChangePasswordForm />
        </div>
      </section>
    </main>
  );
}
