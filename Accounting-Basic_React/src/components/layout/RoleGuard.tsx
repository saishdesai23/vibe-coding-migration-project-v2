import { Navigate, Outlet } from 'react-router-dom';

import { useAuthStore } from '@/stores/authStore';
import { ROUTES } from '@/lib/routes';

import type { UserRole } from '@/types/common';

interface RoleGuardProps {
  allowedRoles: UserRole[];
}

export function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const user = useAuthStore((state) => state.user);

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.unauthorized} replace />;
  }

  return <Outlet />;
}
