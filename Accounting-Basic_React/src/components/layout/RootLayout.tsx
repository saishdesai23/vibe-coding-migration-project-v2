import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { Skeleton } from '@/components/feedback/Skeleton';

import styles from './RootLayout.module.css';

export function RootLayout() {
  return (
    <div className={styles.root}>
      <ErrorBoundary>
        <Suspense fallback={<Skeleton height="100dvh" />}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
