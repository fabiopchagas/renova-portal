import { describe, expect, it } from 'vitest';
import { ApiError, isApiError } from './errors';

describe('ApiError (R4)', () => {
  it('maps validation details to the first message of each field', () => {
    const error = ApiError.fromResponse(400, {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        details: [
          { field: 'email', messages: ['email must be an email', 'other'] },
          { field: 'name', messages: [] },
        ],
      },
    });

    expect(error).toMatchObject({ status: 400, code: 'VALIDATION_ERROR' });
    expect(error.fieldErrors).toEqual({ email: 'email must be an email', name: 'Invalid input' });
  });

  it('maps a conflict on a field', () => {
    const error = ApiError.fromResponse(409, {
      error: { code: 'CONFLICT', message: 'Email already in use', details: { field: 'email' } },
    });

    expect(error.fieldErrors).toEqual({ email: 'Email already in use' });
    expect(isApiError(error, 'CONFLICT')).toBe(true);
    expect(isApiError(error, 'NOT_FOUND')).toBe(false);
  });

  it('treats unknown bodies as internal errors', () => {
    const error = ApiError.fromResponse(502, '<html>Bad gateway</html>');

    expect(error).toMatchObject({ status: 502, code: 'INTERNAL_ERROR', fieldErrors: {} });
  });

  it('has a network error for unreachable APIs', () => {
    expect(ApiError.network()).toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });
});
