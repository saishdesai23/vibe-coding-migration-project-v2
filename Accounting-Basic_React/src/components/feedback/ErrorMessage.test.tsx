import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ErrorMessage } from './ErrorMessage';
import { ApiError } from '@/lib/api/errors';

describe('ErrorMessage', () => {
  it('shows user-friendly message for auth error', () => {
    render(<ErrorMessage error={new ApiError(401, 'UNAUTHORIZED', 'Token expired')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Your session has expired');
  });

  it('shows user-friendly message for forbidden error', () => {
    render(<ErrorMessage error={new ApiError(403, 'FORBIDDEN', 'Access denied')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('do not have permission');
  });

  it('shows user-friendly message for not found error', () => {
    render(<ErrorMessage error={new ApiError(404, 'NOT_FOUND', 'Missing')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('not found');
  });

  it('shows user-friendly message for server error', () => {
    render(<ErrorMessage error={new ApiError(500, 'SERVER_ERROR', 'Internal')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong on our end');
  });

  it('shows validation error message as-is', () => {
    render(<ErrorMessage error={new ApiError(422, 'VALIDATION', 'Email is invalid')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Email is invalid');
  });

  it('shows generic message for unknown errors', () => {
    render(<ErrorMessage error={new Error('Unknown failure')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('An unexpected error occurred');
  });

  it('renders retry button when retry callback provided', async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(<ErrorMessage error={new Error('fail')} retry={retry} />);
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('does not render retry button when no retry callback', () => {
    render(<ErrorMessage error={new Error('fail')} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
