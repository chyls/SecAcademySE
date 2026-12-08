import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export function ProtectedRoute() {
  const { isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <main className='grid min-h-screen place-items-center bg-bg'>
        <p className='font-heading text-lg text-accent-cyan'>Loading session...</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to='/' replace />;
  }

  return <Outlet />;
}
