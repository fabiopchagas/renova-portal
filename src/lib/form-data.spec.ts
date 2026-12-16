import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { readForm, toFieldErrors } from './form-data';

describe('readForm', () => {
  it('reads strings and turns missing or file fields into empty strings', () => {
    const form = new FormData();
    form.set('name', 'Ana');
    form.set('file', new Blob(['x']));

    expect(readForm(form, ['name', 'email', 'file'])).toEqual({ name: 'Ana', email: '', file: '' });
  });
});

describe('toFieldErrors', () => {
  it('keeps the first message of each field', () => {
    const schema = z.object({ name: z.string().min(1, 'first').min(2, 'second'), age: z.string() });

    const result = schema.safeParse({ name: '', age: '1' });

    expect(toFieldErrors(result.error!)).toEqual({ name: 'first' });
  });
});
