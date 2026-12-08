import { Link, NavLink } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { getMyStatsApi } from '@/infrastructure/api/statsApi';
import { useEffect, useState } from 'react';

interface TopBarStats {
  xp: number;
  streak: number;
  lives: number;
}

export function DashboardTopBar() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<TopBarStats | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    void getMyStatsApi(token)
      .then((response) => {
        setStats({
          xp: response.xp,
          streak: response.streak,
          lives: response.lives,
        });
      })
      .catch(() => {
        setStats(null);
      });
  }, [token]);

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `font-heading text-base ${isActive ? 'text-accent-green border-b-2 border-accent-green pb-1' : 'text-muted'}`;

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
            <NavLink to='/dashboard/courses/introduction' className={linkClasses}>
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
          <span className='text-sm font-semibold text-accent-orange'>🔥 {stats?.streak ?? 0}</span>
          <span className='text-sm font-semibold text-accent-orange'>❤️ {stats?.lives ?? 0}</span>
          <span className='text-sm font-semibold text-accent-green'>⚡ {stats?.xp?.toLocaleString('en-US') ?? '0'}</span>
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
