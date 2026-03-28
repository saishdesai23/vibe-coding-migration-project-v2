import { Link } from 'react-router-dom';

import { ROUTES } from '@/lib/routes';

export function Component() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-4)', padding: 'var(--spacing-16)' }}>
      <h1>404 — Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to={ROUTES.dashboard}>Go to Dashboard</Link>
    </div>
  );
}

Component.displayName = 'NotFound';
