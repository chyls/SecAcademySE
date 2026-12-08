import { Link, NavLink } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';
import { courseModules } from '@/domains/courses/data/modules';
import type { CourseModule } from '@/shared/types/courses';

interface CoursesSidebarProps {
  module: CourseModule;
  onOpenSettings: () => void;
  onOpenSupport: () => void;
}

export function CoursesSidebar({ module, onOpenSettings, onOpenSupport }: CoursesSidebarProps) {
  return (
    <aside className='w-full border-r border-white/10 bg-[#070d17] p-5 lg:w-64'>
      <div className='rounded-xl border border-white/10 bg-surface p-4'>
        <p className='font-heading text-sm text-accent-cyan'>{module.subtitle}</p>
        <p className='text-sm text-muted'>{module.title}</p>
        <Progress className='mt-4 h-2' value={40} />
        <p className='mt-3 text-[11px] font-bold tracking-widest text-muted uppercase'>Progress: 2/5 Nodes</p>
      </div>

      <nav className='mt-6 space-y-1'>
        {courseModules.map((item) => (
          <NavLink
            key={item.slug}
            to={`/dashboard/courses/${item.slug}`}
            className={({ isActive }) => `block w-full rounded-xl px-4 py-3 text-left text-sm ${
              isActive
                ? 'border border-accent-green/30 bg-surface text-accent-green'
                : 'text-muted hover:bg-white/5'
            }`}
          >
            {item.name}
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
