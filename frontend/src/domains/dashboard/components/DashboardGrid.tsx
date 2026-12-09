import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getCourseProgressApi, getLeaderboardApi, getMyStatsApi } from '@/infrastructure/api/statsApi';
import { courseModules, defaultCourseModule } from '@/domains/courses/data/modules';
import { formatXp } from '@/shared/utils/numbers';
import { getLevelProgress } from '@/shared/utils/levels';
import { useEffect, useMemo, useState } from 'react';
import type { CourseProgressItem, LeaderboardItem, UserStats } from '@/shared/types/dashboard';

const newsImage = 'https://www.figma.com/api/mcp/asset/ff0c086c-2b6d-4eb7-a5f1-bf2c1ba20bae';

export function DashboardGrid() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [courseProgress, setCourseProgress] = useState<CourseProgressItem[]>([]);

  useEffect(() => {
    if (!token) {
      return;
    }

    void getMyStatsApi(token)
      .then((response) => setStats(response))
      .catch(() => setStats(null));
  }, [token]);

  useEffect(() => {
    void getLeaderboardApi()
      .then((response) => setLeaderboard(response.items))
      .catch(() => setLeaderboard([]));
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    void getCourseProgressApi(token)
      .then((response) => setCourseProgress(response.items))
      .catch(() => setCourseProgress([]));
  }, [token]);

  const topUsers = useMemo(() => leaderboard.slice(0, 3), [leaderboard]);
  const levelProgress = useMemo(() => getLevelProgress(stats?.xp ?? 0), [stats?.xp]);
  // Only modules with real backend content can be resumed.
  const trackedModuleSlugs = courseModules
    .filter((module) => module.available)
    .map((module) => module.slug);

  const resumeTarget = (() => {
    for (const moduleSlug of trackedModuleSlugs) {
      const progress = courseProgress.find((entry) => entry.moduleSlug === moduleSlug);

      if (!progress) {
        return {
          moduleSlug,
          chapter: '1',
        };
      }

      if (progress.currentNode !== 'completed') {
        return {
          moduleSlug,
          chapter: progress.currentNode,
        };
      }
    }

    return {
      moduleSlug: trackedModuleSlugs[trackedModuleSlugs.length - 1] ?? defaultCourseModule.slug,
      chapter: 'completed',
    };
  })();

  return (
    <section className='mx-auto grid max-w-[1280px] gap-6 px-6 py-6 lg:grid-cols-12'>
      <Card className='relative col-span-12 overflow-hidden bg-[linear-gradient(120deg,#1b2028_0%,#1a2433_100%)] lg:col-span-8'>
        <div className='pointer-events-none absolute -right-10 -bottom-12 h-56 w-56 rounded-full bg-accent-lime/10 blur-3xl' />
        <CardContent className='p-8'>
          <Badge className='mb-4'>SECURITY CLEARANCE: ACTIVE</Badge>
          <h1 className='font-heading text-5xl font-bold tracking-tight'>
            Level {levelProgress.current.level}{' '}
            <span className='text-accent-lime'>{levelProgress.current.name}</span>
          </h1>
          <div className='mt-6 flex max-w-md items-center justify-between text-sm'>
            <span className='text-muted'>
              {levelProgress.next
                ? `XP Progress to Level ${levelProgress.next.level}`
                : 'MAX LEVEL Reached'}
            </span>
            <span className='font-semibold text-accent-lime'>
              {levelProgress.next
                ? `${formatXp(levelProgress.xpIntoLevel)} / ${formatXp(levelProgress.xpNeededForNextLevel)}`
                : formatXp(stats?.xp ?? 0)}
            </span>
          </div>
          <Progress value={levelProgress.progressPercent} className='mt-3 h-3' />
          <div className='mt-8 flex flex-wrap gap-3'>
            <Link
              to={`/dashboard/courses/${resumeTarget.moduleSlug}`}
              className='inline-flex h-11 items-center justify-center whitespace-nowrap rounded-xl border-b-2 border-[#97ee00] bg-accent-lime px-5 font-heading text-sm font-semibold tracking-wide text-[#3e6600] transition-colors hover:bg-[#c8ff78]'
            >
              RESUME MISSION ▷
            </Link>
            <Button variant='outline' className='font-heading uppercase tracking-wide' onClick={() => {
              window.location.href = `/dashboard/courses/${defaultCourseModule.slug}`;
            }}>
              VIEW MODULES
            </Button>
          </div>
          <p className='mt-3 text-xs uppercase tracking-[0.16em] text-muted'>
            {resumeTarget.chapter === 'completed'
              ? `${courseModules.find((module) => module.slug === resumeTarget.moduleSlug)?.name ?? 'Module'} completed`
              : `Continue at ${courseModules.find((module) => module.slug === resumeTarget.moduleSlug)?.name ?? resumeTarget.moduleSlug}`}
          </p>
        </CardContent>
      </Card>

      <div className='col-span-12 grid gap-6 lg:col-span-4'>
        <Card className='bg-surface'>
          <CardContent className='flex items-center justify-between p-6'>
            <div>
              <p className='text-xs uppercase tracking-[0.16em] text-muted'>Current Streak</p>
              <p className='mt-2 text-4xl font-bold text-accent-orange'>{stats?.streak ?? 0} {(stats?.streak ?? 0) === 1 ? 'Day' : 'Days'}</p>
            </div>
            <span className='text-4xl text-accent-orange'>🔥</span>
          </CardContent>
        </Card>
        <Card className='bg-surface'>
          <CardContent className='flex items-center justify-between p-6'>
            <div>
              <p className='text-xs uppercase tracking-[0.16em] text-muted'>Total XP</p>
              <p className='mt-2 text-4xl font-bold text-accent-lime'>{formatXp(stats?.xp ?? 0)}</p>
            </div>
            <span className='text-4xl text-accent-lime'>⚡</span>
          </CardContent>
        </Card>
      </div>

      <Card id='leaderboard' className='col-span-12 bg-surface lg:col-span-4'>
        <CardHeader>
          <CardTitle>Top Operatives</CardTitle>
        </CardHeader>
        <CardContent className='space-y-3'>
          {topUsers.map((topUser) => (
            <div key={topUser.userId} className='flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3'>
              <span className='w-8 text-sm font-bold text-accent-lime'>{String(topUser.rank).padStart(2, '0')}</span>
              <div className='flex-1'>
                <p className='font-semibold text-text'>{topUser.name}</p>
                <p className='text-xs text-muted'>{formatXp(topUser.xp)} XP</p>
              </div>
            </div>
          ))}
          <div className='rounded-xl border border-accent-cyan/40 bg-accent-cyan/10 p-3'>
            <p className='font-semibold text-text'>{user?.username ?? 'You'}</p>
            <p className='text-xs text-accent-cyan'>{formatXp(stats?.xp ?? 0)} XP</p>
          </div>
        </CardContent>
      </Card>

      <Card className='col-span-12 overflow-hidden bg-surface lg:col-span-8'>
        <div className='grid h-full md:grid-cols-[1fr_1fr]'>
          <div className='relative min-h-[280px]'>
            <img src={newsImage} alt='Cyber news' className='h-full w-full object-cover' />
            <div className='absolute inset-0 bg-gradient-to-t from-surface to-transparent' />
            <Badge variant='orange' className='absolute top-4 left-4'>
              BREAKING INTEL
            </Badge>
          </div>
          <div className='p-8'>
            <p className='text-xs font-bold tracking-[0.28em] text-accent-cyan uppercase'>Daily News Feed</p>
            <h3 className='mt-3 font-heading text-5xl font-bold leading-tight'>Major Data Breach at Global Corp</h3>
            <p className='mt-4 text-base text-muted'>
              An unprecedented breach has exposed millions of records. Analyze the attack vector and deploy countermeasures to earn bonus XP.
            </p>
            <p className='mt-6 text-sm font-bold uppercase tracking-wide text-accent-lime'>INVESTIGATE REPORT → <span className='text-muted'>4 mins ago</span></p>
          </div>
        </div>
      </Card>

      <Link
        to='/dashboard/ai-assistant'
        className='fixed right-8 bottom-8 flex items-center gap-2 rounded-full border border-accent-cyan/40 bg-[#0f1a24] px-4 py-3 text-sm font-semibold text-accent-cyan shadow-[0_0_30px_rgba(0,227,253,0.35)] transition hover:-translate-y-0.5 hover:bg-[#122333]'
      >
        <span className='text-lg' aria-hidden>
          🤖
        </span>
        <span>AI Assistant</span>
      </Link>
    </section>
  );
}
