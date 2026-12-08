import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function CoursesRightPanel() {
  return (
    <aside className='w-full space-y-4 p-5 lg:w-80'>
      <Card className='bg-surface'>
        <CardHeader>
          <CardTitle className='text-base'>Session Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4 text-sm'>
            <div className='flex items-center justify-between'>
              <span className='text-muted'>Daily Streak</span>
              <span className='font-bold text-accent-orange'>12 Days</span>
            </div>
            <Progress value={70} className='h-2' />
            <div className='flex items-center justify-between'>
              <span className='text-muted'>XP Gained</span>
              <span className='font-bold text-accent-cyan'>+1,240</span>
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-muted'>Leaderboard</span>
              <span className='font-bold text-accent-lime'>Top 4%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className='bg-surface'>
        <CardHeader>
          <CardTitle className='text-base'>Pro Tip</CardTitle>
        </CardHeader>
        <CardContent className='text-sm text-muted'>
          Always sanitize user input. SQL injections often occur when input is directly concatenated into queries.
          <p className='mt-4 font-heading text-xs font-bold uppercase tracking-wider text-accent-cyan'>Read Docs →</p>
        </CardContent>
      </Card>
    </aside>
  );
}
