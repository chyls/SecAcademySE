import { AIAssistantSection } from '@/domains/dashboard/components/AIAssistantSection';
import { DashboardTopBar } from '@/domains/dashboard/components/DashboardTopBar';

export function AIAssistantPage() {
  return (
    <main className='min-h-screen bg-bg'>
      <DashboardTopBar />
      <section className='h-[calc(100vh-5.25rem)] px-4 py-4 sm:px-6 sm:py-6'>
        <AIAssistantSection className='w-full' />
      </section>
    </main>
  );
}
