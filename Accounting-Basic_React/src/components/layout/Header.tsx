import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/features/auth/services/authApi';

import styles from './Header.module.css';

export function Header() {
  const user = useAuthStore((state) => state.user);

  const handleLogout = () => {
    void authApi.logout();
  };

  return (
    <header className={styles.header}>
      <div className={styles.spacer} />
      <div className={styles.userSection}>
        {user && (
          <>
            <span className={styles.username}>
              {user.username} ({user.role})
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
