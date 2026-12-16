import type { FieldErrors } from './api/errors';

export interface FormState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: FieldErrors;
  code?: 'EMAIL_TAKEN';
  values?: Record<string, string>;
}

export const idleState: FormState = { status: 'idle' };

export const errorState = (message: string, extra: Omit<FormState, 'status' | 'message'> = {}) =>
  ({ status: 'error', message, ...extra }) satisfies FormState;

export const successState = (message: string): FormState => ({ status: 'success', message });
