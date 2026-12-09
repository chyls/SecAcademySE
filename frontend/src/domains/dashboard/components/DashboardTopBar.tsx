import { Link, NavLink, useLocation } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { defaultCourseModule } from '@/domains/courses/data/modules';
import { useAuth } from '@/hooks/useAuth';
import { STATS_CHANGED_EVENT } from '@/infrastructure/api/modulesApi';
import { getMyStatsApi } from '@/infrastructure/api/statsApi';
import { useEffect, useState } from 'react';

interface TopBarStats {
  xp: number;
  streak: number;
}

export function DashboardTopBar() {
  const { token, user } = useAuth();
  const { pathname } = useLocation();
  const [stats, setStats] = useState<TopBarStats | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    const load = () => {
      void getMyStatsApi(token)
        .then((response) => setStats({ xp: response.xp, streak: response.streak }))
        .catch(() => setStats(null));
    };

    load();
    // Reload whenever a lesson or challenge changes XP/streak.
    window.addEventListener(STATS_CHANGED_EVENT, load);
    return () => window.removeEventListener(STATS_CHANGED_EVENT, load);
  }, [token]);

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `font-heading text-base ${isActive ? 'text-accent-green border-b-2 border-accent-green pb-1' : 'text-muted'}`;
  const inCourses = pathname.startsWith('/dashboard/courses');

  return (
    <header className='border-b border-white/10 bg-bg/95 px-6 py-4'>
      <div className='mx-auto flex max-w-[1280px] items-center justify-between'>
        <div className='flex items-center gap-8'>
          <Link to='/' className='font-heading text-4xl font-bold tracking-tight text-accent-green'>
            SecAcademy
          </Link>
          <nav className='flex items-center gap-6'>
            <NavLink to='/dashboard' className={linkClasses} end>
              Home
            </NavLink>
            <NavLink to={`/dashboard/courses/${defaultCourseModule.slug}`} className={() => linkClasses({ isActive: inCourses })}>
              Courses
            </NavLink>
            <NavLink to='/dashboard/leaderboard' className={linkClasses}>
              Leaderboard
            </NavLink>
            <NavLink to='/dashboard/ai-assistant' className={linkClasses}>
              AI Assistant
            </NavLink>
          </nav>
        </div>

        <div className='flex items-center gap-4 rounded-full bg-surface2 px-4 py-2'>
          <span className='text-sm font-semibold text-accent-orange' title='Daily streak'>🔥 {stats?.streak ?? 0}</span>
          <span className='text-sm font-semibold text-accent-green' title='Total XP'>⚡ {stats?.xp?.toLocaleString('en-US') ?? '0'}</span>
          <Link to='/dashboard/profile'>
            <Avatar className='border-2 border-accent-green'>
              <AvatarFallback className='bg-accent-lime text-[#3e6600]'>{user?.avatarInitial ?? 'U'}</AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
    </header>
  );
}
