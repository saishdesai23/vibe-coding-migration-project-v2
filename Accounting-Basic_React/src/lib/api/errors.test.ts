import { describe, it, expect } from 'vitest';

import { ApiError } from './errors';

describe('ApiError', () => {
  it('creates an error with status, code, and message', () => {
    const error = new ApiError(404, 'NOT_FOUND', 'Resource not found');
    expect(error.status).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe('Resource not found');
    expect(error.name).toBe('ApiError');
    expect(error).toBeInstanceOf(Error);
  });

  it('stores optional details', () => {
    const details = { field: 'email', reason: 'invalid' };
    const error = new ApiError(422, 'VALIDATION', 'Invalid input', details);
    expect(error.details).toEqual(details);
  });

  describe('classification getters', () => {
    it('isAuthError returns true for 401', () => {
      expect(new ApiError(401, 'UNAUTHORIZED', '').isAuthError).toBe(true);
      expect(new ApiError(403, 'FORBIDDEN', '').isAuthError).toBe(false);
    });

    it('isForbidden returns true for 403', () => {
      expect(new ApiError(403, 'FORBIDDEN', '').isForbidden).toBe(true);
      expect(new ApiError(401, 'UNAUTHORIZED', '').isForbidden).toBe(false);
    });

    it('isNotFound returns true for 404', () => {
      expect(new ApiError(404, 'NOT_FOUND', '').isNotFound).toBe(true);
      expect(new ApiError(500, 'SERVER', '').isNotFound).toBe(false);
    });

    it('isValidationError returns true for 422', () => {
      expect(new ApiError(422, 'VALIDATION', '').isValidationError).toBe(true);
      expect(new ApiError(400, 'BAD_REQUEST', '').isValidationError).toBe(false);
    });

    it('isServerError returns true for 500+', () => {
      expect(new ApiError(500, 'SERVER', '').isServerError).toBe(true);
      expect(new ApiError(503, 'UNAVAILABLE', '').isServerError).toBe(true);
      expect(new ApiError(499, 'CLIENT', '').isServerError).toBe(false);
    });
  });
});
