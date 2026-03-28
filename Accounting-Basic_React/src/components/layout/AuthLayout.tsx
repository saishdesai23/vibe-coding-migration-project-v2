import { Navigate, Outlet } from 'react-router-dom';

import { useAuthStore } from '@/stores/authStore';
import { ROUTES } from '@/lib/routes';

export function AuthLayout() {
  const user = useAuthStore((state) => state.user);

  if (user) {
    return <Navigate to={ROUTES.dashboard} replace />;
  }

  return <Outlet />;
}
