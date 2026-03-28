import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { act } from '@testing-library/react';

import { RoleGuard } from './RoleGuard';
import { useAuthStore } from '@/stores/authStore';
import { createMockUser } from '@/test/mocks/factories';

function renderWithRouter(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<RoleGuard allowedRoles={['admin']} />}>
          <Route path="/users" element={<div>Users Page</div>} />
        </Route>
        <Route path="/unauthorized" element={<div>Unauthorized Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

// DD Test: IT-17 (non-admin cannot access users page)
describe('RoleGuard', () => {
  beforeEach(() => {
    act(() => {
      useAuthStore.getState().logout();
    });
  });

  it('allows access for user with correct role', () => {
    act(() => {
      useAuthStore.getState().setUser(createMockUser({ role: 'admin' }));
    });
    renderWithRouter('/users');
    expect(screen.getByText('Users Page')).toBeInTheDocument();
  });

  it('redirects to unauthorized for user with wrong role', () => {
    act(() => {
      useAuthStore.getState().setUser(createMockUser({ role: 'editor' }));
    });
    renderWithRouter('/users');
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument();
    expect(screen.queryByText('Users Page')).not.toBeInTheDocument();
  });

  it('redirects to unauthorized when no user is logged in', () => {
    renderWithRouter('/users');
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument();
  });

  it('redirects viewer role to unauthorized', () => {
    act(() => {
      useAuthStore.getState().setUser(createMockUser({ role: 'viewer' }));
    });
    renderWithRouter('/users');
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument();
  });
});
