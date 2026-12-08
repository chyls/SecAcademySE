import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardTopBar } from '@/domains/dashboard/components/DashboardTopBar';
import { getLeaderboardApi } from '@/infrastructure/api/statsApi';
import type { LeaderboardItem } from '@/shared/types/dashboard';

export function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);

  useEffect(() => {
    void getLeaderboardApi()
      .then((response) => setLeaderboard(response.items))
      .catch(() => setLeaderboard([]));
  }, []);

  return (
    <main className='min-h-screen bg-bg'>
      <DashboardTopBar />
      <section className='mx-auto max-w-[980px] px-6 py-8'>
        <Card className='bg-surface'>
          <CardHeader>
            <CardTitle className='font-heading text-3xl'>Global Leaderboard</CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            {leaderboard.length === 0 ? (
              <p className='text-sm text-muted'>No ranking data available yet.</p>
            ) : (
              leaderboard.map((entry) => (
                <div key={entry.userId} className='flex items-center justify-between rounded-xl border border-white/10 bg-[#111824] px-4 py-3'>
                  <div className='flex items-center gap-3'>
                    <span className='inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent-lime/20 font-heading text-sm text-accent-lime'>
                      #{entry.rank}
                    </span>
                    <div>
                      <p className='font-semibold text-text'>{entry.name}</p>
                      <p className='text-xs text-muted'>Operator ID: {entry.userId.slice(-6).toUpperCase()}</p>
                    </div>
                  </div>
                  <p className='font-heading text-accent-cyan'>{entry.xp.toLocaleString('en-US')} XP</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
