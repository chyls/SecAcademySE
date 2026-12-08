import { Badge } from '@/components/ui/badge';
import type { CourseModule } from '@/shared/types/courses';

interface CoursesContentProps {
  module: CourseModule;
}

const statusStyles: Record<CourseModule['nodes'][number]['status'], string> = {
  completed: 'bg-accent-lime text-[#3e6600] border-accent-lime',
  active: 'bg-accent-cyan text-[#003b42] border-accent-cyan shadow-[0_0_30px_rgba(0,227,253,0.35)]',
  locked: 'bg-surface2 text-muted border-white/10',
  boss: 'bg-accent-orange/20 text-accent-orange border-accent-orange/50',
};

export function CoursesContent({ module }: CoursesContentProps) {
  return (
    <section className='relative flex-1 overflow-hidden p-8'>
      <div className='pointer-events-none absolute inset-0'>
        <div className='absolute top-10 right-0 h-[32rem] w-[32rem] rounded-full bg-accent-cyan/5 blur-[100px]' />
        <div className='absolute bottom-0 left-[10%] h-[28rem] w-[28rem] rounded-full bg-accent-lime/5 blur-[90px]' />
      </div>

      <div className='relative mx-auto flex w-full max-w-[960px] flex-col items-center gap-6 text-center'>
        <div>
          <Badge className='mb-4'>CURRENT OBJECTIVE: {module.subtitle.toUpperCase()}</Badge>
          <h1 className='font-heading text-6xl font-bold tracking-tight'>{module.title}</h1>
          <p className='mx-auto mt-4 max-w-2xl text-xl text-muted'>
            {module.objective}
          </p>
        </div>

        <div className='relative mt-6 min-h-[780px] w-full rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_top,#0d1a2a_0%,#090f18_60%,#090f18_100%)] overflow-hidden'>
          <div className='absolute top-10 bottom-10 left-1/2 z-0 -translate-x-1/2 border-l-2 border-dashed border-white/20' />

          <div className='relative z-10 mx-auto flex w-full flex-col items-center gap-10 py-16 pb-24'>
            {module.nodes.map((node) => (
              <div key={node.id} className='flex flex-col items-center text-center'>
                <div className={`flex h-16 w-32 items-center justify-center rounded-full border-2 px-4 font-heading text-xs font-bold tracking-wide ${statusStyles[node.status]}`}>
                  {node.status === 'completed' ? '✓' : node.status === 'locked' ? '🔒' : node.status === 'active' ? '◉' : '🏆'}
                </div>
                <p className='mt-3 text-xs uppercase tracking-widest text-muted'>{node.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
