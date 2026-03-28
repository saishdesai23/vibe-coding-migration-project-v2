import { NavLink } from 'react-router-dom';

import { ROUTES } from '@/lib/routes';
import { useAuthStore } from '@/stores/authStore';
import { hasPermission } from '@/lib/auth/permissions';

import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { to: ROUTES.dashboard, label: 'Dashboard', permission: null },
  { to: ROUTES.inventory, label: 'Inventory', permission: 'inventory:read' as const },
  { to: ROUTES.suppliers, label: 'Suppliers', permission: 'suppliers:read' as const },
  { to: ROUTES.companySetup, label: 'Company', permission: 'company:read' as const },
  { to: ROUTES.users, label: 'Users', permission: 'users:read' as const },
] as const;

export function Sidebar() {
  const role = useAuthStore((state) => state.user?.role);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <h1 className={styles.brandText}>Accounting Basic</h1>
      </div>
      <nav className={styles.nav} aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          if (item.permission && role && !hasPermission(role, item.permission)) {
            return null;
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
