import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

interface LandingTopNavProps {
  onOpenAuth: () => void;
}

export function LandingTopNav({ onOpenAuth }: LandingTopNavProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <header className='sticky top-0 z-50 border-b border-white/10 bg-bg/90 backdrop-blur'>
      <div className='mx-auto flex max-w-[1280px] items-center justify-between px-6 py-4'>
        <span className='font-heading text-2xl font-bold tracking-tight text-accent-lime'>
          SecAcademy
        </span>

        <nav className='hidden items-center gap-8 md:flex'>
          <a className='font-heading text-xs font-bold tracking-wider text-accent-lime' href='#missions'>
            MISSIONS
          </a>
          <a className='font-heading text-xs font-medium tracking-wider text-muted' href='#academy'>
            ACADEMY
          </a>
          <a className='font-heading text-xs font-medium tracking-wider text-muted' href='#terminal'>
            TERMINAL
          </a>
          <a className='font-heading text-xs font-medium tracking-wider text-muted' href='#ranking'>
            RANKING
          </a>
        </nav>

        <div className='flex items-center gap-3'>
          {user ? (
            <>
              <span className='font-heading text-sm text-text'>{user.username}</span>
              <Button className='font-heading text-xs tracking-wide uppercase' onClick={() => navigate('/dashboard')}>
                INITIALIZE
              </Button>
            </>
          ) : (
            <Button
              variant='ghost'
              size='sm'
              className='font-heading text-xs tracking-wide uppercase text-muted'
              onClick={onOpenAuth}
            >
              LOGIN
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
