import { useNavigate } from 'react-router-dom';

import { LoginForm } from '@/features/auth';
import { ROUTES } from '@/lib/routes';

export function Component() {
  const navigate = useNavigate();

  return <LoginForm onSuccess={() => navigate(ROUTES.dashboard)} />;
}

Component.displayName = 'Login';
