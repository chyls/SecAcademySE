import { Link, NavLink } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';
import { courseModules } from '@/domains/courses/data/modules';
import type { CourseModule } from '@/shared/types/courses';
import type { ModuleProgress } from '@/shared/types/modules';

interface CoursesSidebarProps {
  module: CourseModule;
  progress: ModuleProgress | null;
  onOpenSettings: () => void;
  onOpenSupport: () => void;
}

export function CoursesSidebar({ module, progress, onOpenSettings, onOpenSupport }: CoursesSidebarProps) {
  const percent = progress ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <aside className='w-full border-r border-white/10 bg-[#070d17] p-5 lg:w-64'>
      <div className='rounded-xl border border-white/10 bg-surface p-4'>
        <p className='font-heading text-sm text-accent-cyan'>{module.subtitle}</p>
        <p className='text-sm text-muted'>{module.title}</p>
        {module.available ? (
          <>
            <Progress className='mt-4 h-2' value={percent} />
            <p className='mt-3 text-[11px] font-bold tracking-widest text-muted uppercase'>
              {progress ? `Progress: ${progress.done}/${progress.total} steps` : 'Loading progress…'}
            </p>
          </>
        ) : (
          <p className='mt-3 text-[11px] font-bold tracking-widest text-muted uppercase'>Coming soon</p>
        )}
      </div>

      <nav className='mt-6 space-y-1'>
        {courseModules.map((item) => (
          <NavLink
            key={item.slug}
            to={`/dashboard/courses/${item.slug}`}
            className={({ isActive }) => `flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm ${
              isActive
                ? 'border border-accent-green/30 bg-surface text-accent-green'
                : item.available
                  ? 'text-text hover:bg-white/5'
                  : 'text-muted/70 hover:bg-white/5'
            }`}
          >
            <span>{item.name}</span>
            {item.available ? null : <span className='text-[10px] font-bold tracking-wider uppercase'>Soon</span>}
          </NavLink>
        ))}
      </nav>

      <div className='mt-8 space-y-2 text-sm text-muted'>
        <button className='block text-left hover:text-accent-cyan' type='button' onClick={onOpenSettings}>⚙ Settings</button>
        <button className='block text-left hover:text-accent-cyan' type='button' onClick={onOpenSupport}>❔ Support</button>
      </div>

      <Link to='/dashboard' className='mt-8 block text-xs text-accent-cyan'>
        ← Back to Dashboard
      </Link>
    </aside>
  );
}
