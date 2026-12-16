import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { emailField, optionalField, textField } from './validation';

const check = (schema: z.ZodType, value: unknown) => {
  const result = schema.safeParse(value);
  return result.success ? { value: result.data } : { error: result.error.issues[0]?.message };
};

describe('fields (R35, R36)', () => {
  it.each<[string, z.ZodType, unknown, unknown]>([
    ['text', textField({ min: 2, max: 5 }), '  Ana ', 'Ana'],
    ['email', emailField(), ' Ana@Example.COM ', 'ana@example.com'],
  ])('normalizes %s', (_name, schema, input, output) => {
    expect(check(schema, input)).toEqual({ value: output });
  });

  it.each<[string, z.ZodType, unknown, string]>([
    ['text', textField({ min: 2, max: 5 }), 'A', 'Use pelo menos 2 caracteres.'],
    ['long text', textField({ max: 5 }), 'Ana Silva', 'Use no máximo 5 caracteres.'],
    ['email', emailField(), 'nope', 'Informe um e-mail válido.'],
  ])('explains an invalid %s', (_name, schema, input, message) => {
    expect(check(schema, input)).toEqual({ error: message });
  });

  it.each<[string, z.ZodType]>([
    ['text', textField({ min: 2, max: 5 })],
    ['email', emailField()],
  ])('reports a blank %s as required', (_name, schema) => {
    expect(check(schema, '  ')).toEqual({ error: 'Campo obrigatório.' });
    expect(check(schema, undefined)).toEqual({ error: 'Campo obrigatório.' });
  });

  it('accepts a blank optional field as null and still validates a filled one', () => {
    expect(check(optionalField(emailField()), ' ')).toEqual({ value: null });
    expect(check(optionalField(emailField()), 'ana@example.com')).toEqual({
      value: 'ana@example.com',
    });
    expect(check(optionalField(emailField()), 'nope')).toEqual({
      error: 'Informe um e-mail válido.',
    });
  });

  it('falls back to Portuguese messages from Zod', () => {
    expect(check(z.number(), 'a').error).toMatch(/^Entrada inválida/);
  });
});
