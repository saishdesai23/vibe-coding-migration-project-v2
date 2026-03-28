import { createBrowserRouter, Navigate } from 'react-router-dom';

import { RootLayout } from '@/components/layout/RootLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedLayout } from '@/components/layout/ProtectedLayout';
import { RoleGuard } from '@/components/layout/RoleGuard';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      // Public routes
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', lazy: () => import('@/pages/Login') },
        ],
      },
      // Protected routes
      {
        element: <ProtectedLayout />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <Navigate to="/dashboard" replace /> },
              { path: '/dashboard', lazy: () => import('@/pages/Dashboard') },
              // Inventory routes
              { path: '/inventory', lazy: () => import('@/pages/Inventory') },
              { path: '/inventory/add', lazy: () => import('@/pages/InventoryAdd') },
              { path: '/inventory/:itemId/edit', lazy: () => import('@/pages/InventoryEdit') },
              // Supplier routes
              { path: '/suppliers', lazy: () => import('@/pages/Suppliers') },
              { path: '/suppliers/add', lazy: () => import('@/pages/SupplierAdd') },
              { path: '/suppliers/:supplierId/edit', lazy: () => import('@/pages/SupplierEdit') },
              // Company setup — admin only
              {
                element: <RoleGuard allowedRoles={['admin']} />,
                children: [
                  { path: '/company/setup', lazy: () => import('@/pages/CompanySetup') },
                ],
              },
              // User management — admin only
              {
                element: <RoleGuard allowedRoles={['admin']} />,
                children: [
                  { path: '/users', lazy: () => import('@/pages/Users') },
                  { path: '/users/add', lazy: () => import('@/pages/UserAdd') },
                  { path: '/users/:userId/edit', lazy: () => import('@/pages/UserEdit') },
                ],
              },
              // Error pages
              { path: '/unauthorized', lazy: () => import('@/pages/Unauthorized') },
            ],
          },
        ],
      },
      // Catch-all
      { path: '*', lazy: () => import('@/pages/NotFound') },
    ],
  },
]);
