import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DashboardTopBar } from '@/domains/dashboard/components/DashboardTopBar';
import { CoursesContent } from '@/domains/courses/components/CoursesContent';
import { JavaScriptMvpCourse } from '@/domains/courses/components/JavaScriptMvpCourse';
import { ModuleLessonPlanner } from '@/domains/courses/components/ModuleLessonPlanner';
import { CoursesRightPanel } from '@/domains/courses/components/CoursesRightPanel';
import { CoursesSidebar } from '@/domains/courses/components/CoursesSidebar';
import { SettingsModal } from '@/domains/courses/components/SettingsModal';
import { SupportModal } from '@/domains/courses/components/SupportModal';
import { getLessonPlanForModule } from '@/domains/courses/data/lessonPlans';
import { courseModules, findCourseModule } from '@/domains/courses/data/modules';

const fallbackModule = courseModules[0];

export function CoursesModulePage() {
  const { slug } = useParams();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const module = useMemo(() => {
    if (!slug) {
      return fallbackModule;
    }

    return findCourseModule(slug) ?? fallbackModule;
  }, [slug]);

  const lessonPlan = useMemo(() => getLessonPlanForModule(module), [module]);

  return (
    <main className='min-h-screen bg-bg'>
      <DashboardTopBar />
      <div className='flex flex-col lg:flex-row'>
        <CoursesSidebar
          module={module}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSupport={() => setIsSupportOpen(true)}
        />
        {module.slug === 'javascript-mvp' ? (
          <JavaScriptMvpCourse />
        ) : lessonPlan ? (
          <ModuleLessonPlanner lessonPlan={lessonPlan} module={module} />
        ) : (
          <CoursesContent module={module} />
        )}
        {module.slug === 'javascript-mvp' || lessonPlan ? null : <CoursesRightPanel />}
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </main>
  );
}
