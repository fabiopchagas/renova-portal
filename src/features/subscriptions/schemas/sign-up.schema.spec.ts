import { describe, expect, it } from 'vitest';
import { toFieldErrors } from '@/lib/form-data';
import { signUpSchema } from './sign-up.schema';

describe('signUpSchema (R21, R35, R36)', () => {
  it('trims, lowercases the e-mail and turns an empty company into null', () => {
    const values = { name: '  Ana Silva ', email: ' Ana@Example.COM ', company: '  ' };

    const customer = signUpSchema.parse(values);

    expect(customer).toEqual({ name: 'Ana Silva', email: 'ana@example.com', company: null });
  });

  it('explains each invalid field in Portuguese', () => {
    const values = { name: 'A', email: 'not-an-email', company: 'x'.repeat(121) };

    const result = signUpSchema.safeParse(values);

    expect(toFieldErrors(result.error!)).toEqual({
      name: 'Use pelo menos 2 caracteres.',
      email: 'Informe um e-mail válido.',
      company: 'Use no máximo 120 caracteres.',
    });
  });

  it('requires the name and the e-mail', () => {
    const result = signUpSchema.safeParse({ name: '', email: '', company: '' });

    expect(toFieldErrors(result.error!)).toEqual({
      name: 'Campo obrigatório.',
      email: 'Campo obrigatório.',
    });
  });
});
