import type { FormState } from '@/lib/form-state';
import { Alert } from './Alert';

export function FormMessage({ state }: { state: FormState }) {
  const tone = state.status === 'success' ? 'success' : 'danger';
  return (
    <div aria-live="polite" aria-atomic="true">
      {state.status !== 'idle' && state.message && <Alert tone={tone}>{state.message}</Alert>}
    </div>
  );
}
