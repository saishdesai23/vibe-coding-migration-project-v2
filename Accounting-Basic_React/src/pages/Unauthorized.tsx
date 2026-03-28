import { Link } from 'react-router-dom';

import { ROUTES } from '@/lib/routes';

export function Component() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-4)', padding: 'var(--spacing-16)' }}>
      <h1>403 — Unauthorized</h1>
      <p>You do not have permission to access this page.</p>
      <Link to={ROUTES.dashboard}>Go to Dashboard</Link>
    </div>
  );
}

Component.displayName = 'Unauthorized';
