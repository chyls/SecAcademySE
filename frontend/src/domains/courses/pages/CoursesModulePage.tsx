import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardTopBar } from '@/domains/dashboard/components/DashboardTopBar';
import { InteractiveModule } from '@/domains/courses/components/InteractiveModule';
import { CoursesSidebar } from '@/domains/courses/components/CoursesSidebar';
import { SettingsModal } from '@/domains/courses/components/SettingsModal';
import { SupportModal } from '@/domains/courses/components/SupportModal';
import { defaultCourseModule, findCourseModule } from '@/domains/courses/data/modules';
import type { ModuleProgress } from '@/shared/types/modules';

// Only modules marked `available` in data/modules.ts have real content right now.
// The older demo components (ModuleLessonPlanner, JavaScriptMvpCourse) are kept in
// the codebase but not shown, because they call backend routes that don't exist.
export function CoursesModulePage() {
  const { slug } = useParams();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [progress, setProgress] = useState<ModuleProgress | null>(null);

  const module = useMemo(() => (slug ? findCourseModule(slug) ?? defaultCourseModule : defaultCourseModule), [slug]);
  const handleProgress = useCallback((next: ModuleProgress) => setProgress(next), []);

  return (
    <main className='min-h-screen bg-bg'>
      <DashboardTopBar />
      <div className='flex flex-col lg:flex-row'>
        <CoursesSidebar
          module={module}
          progress={module.available ? progress : null}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSupport={() => setIsSupportOpen(true)}
        />
        {module.available ? (
          <InteractiveModule key={module.slug} slug={module.slug} onProgressChange={handleProgress} />
        ) : (
          <section className='flex-1 p-6'>
            <Card className='mx-auto max-w-[760px] border-white/10 bg-surface'>
              <CardContent className='space-y-4 p-8 text-center'>
                <Badge variant='muted'>{module.subtitle} · Coming soon</Badge>
                <h1 className='font-heading text-4xl font-bold'>{module.name}</h1>
                <p className='text-muted'>{module.objective}</p>
                <p className='text-sm text-muted'>This module is still being built. Start with SQL Injection in the meantime.</p>
                <Link
                  to={`/dashboard/courses/${defaultCourseModule.slug}`}
                  className='inline-flex h-11 items-center justify-center rounded-xl border-b-2 border-[#97ee00] bg-accent-lime px-5 font-heading text-sm font-semibold text-[#3e6600] hover:bg-[#c8ff78]'
                >
                  Go to {defaultCourseModule.name} →
                </Link>
              </CardContent>
            </Card>
          </section>
        )}
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </main>
  );
}
