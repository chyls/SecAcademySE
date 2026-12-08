import { DashboardGrid } from '@/domains/dashboard/components/DashboardGrid';
import { DashboardTopBar } from '@/domains/dashboard/components/DashboardTopBar';

export function DashboardHomePage() {
  return (
    <main className='min-h-screen bg-bg'>
      <DashboardTopBar />
      <DashboardGrid />
    </main>
  );
}
