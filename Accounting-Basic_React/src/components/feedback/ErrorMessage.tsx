import { ApiError } from '@/lib/api/errors';
import { Button } from '@/components/ui/Button';

interface ErrorMessageProps {
  error: Error;
  retry?: () => void;
}

function getUserFriendlyMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.isAuthError) return 'Your session has expired. Please sign in again.';
    if (error.isForbidden) return 'You do not have permission to perform this action.';
    if (error.isNotFound) return 'The requested resource was not found.';
    if (error.isServerError) return 'Something went wrong on our end. Please try again later.';
    if (error.isValidationError) return error.message;
  }
  return 'An unexpected error occurred.';
}

export function ErrorMessage({ error, retry }: ErrorMessageProps) {
  const message = getUserFriendlyMessage(error);

  return (
    <div role="alert" style={{ padding: 'var(--spacing-4)', textAlign: 'center' }}>
      <p style={{ color: 'var(--color-error)', marginBottom: 'var(--spacing-3)' }}>{message}</p>
      {retry && (
        <Button variant="secondary" size="sm" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}
