import { describe, expect, it, vi } from 'vitest';
import * as customers from '@/lib/api/customers';
import * as session from '@/lib/auth/session';
import { idleState } from '@/lib/form-state';
import { createCustomer } from '@/tests/factories';
import { createFormData as form } from '@/tests/helpers/form-data';
import { signIn, signOut } from './actions';

vi.mock('@/lib/api/customers');
vi.mock('@/lib/auth/session');
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));

const customer = createCustomer({ id: 'cus_1' });

describe('signIn (R9, R11)', () => {
  it('validates again on the server (R21)', async () => {
    const state = await signIn(idleState, form({ email: 'ana', next: '/account' }));

    expect(state.fieldErrors).toEqual({ email: 'Informe um e-mail válido.' });
    expect(customers.findCustomerByEmail).not.toHaveBeenCalled();
  });

  it('says when no account has the e-mail', async () => {
    vi.mocked(customers.findCustomerByEmail).mockResolvedValue(undefined);

    const state = await signIn(idleState, form({ email: 'nobody@example.com', next: '/account' }));

    expect(state.fieldErrors).toEqual({ email: 'Não encontramos uma conta com este e-mail.' });
    expect(session.createSession).not.toHaveBeenCalled();
  });

  it('signs in and returns to the page that asked for it', async () => {
    vi.mocked(customers.findCustomerByEmail).mockResolvedValue(customer);

    await expect(
      signIn(idleState, form({ email: 'ANA@example.com', next: '/account/invoices?page=2' })),
    ).rejects.toThrow('REDIRECT /account/invoices?page=2');
    expect(customers.findCustomerByEmail).toHaveBeenCalledWith('ana@example.com');
    expect(session.createSession).toHaveBeenCalledWith('cus_1');
  });

  it('ignores external redirect targets', async () => {
    vi.mocked(customers.findCustomerByEmail).mockResolvedValue(customer);

    await expect(
      signIn(idleState, form({ email: 'ana@example.com', next: 'https://evil.example' })),
    ).rejects.toThrow('REDIRECT /account');
  });

  it('reports an unavailable API without blaming the e-mail', async () => {
    vi.mocked(customers.findCustomerByEmail).mockRejectedValue(new Error('offline'));

    const state = await signIn(idleState, form({ email: 'ana@example.com', next: '' }));

    expect(state.status).toBe('error');
    expect(state.fieldErrors).toBeUndefined();
    expect(state.message).toMatch(/Não foi possível entrar/);
  });
});

describe('signOut', () => {
  it('ends the session and goes back to the home page', async () => {
    const leaving = signOut();

    await expect(leaving).rejects.toThrow('REDIRECT /');
    expect(session.deleteSession).toHaveBeenCalled();
  });
});
