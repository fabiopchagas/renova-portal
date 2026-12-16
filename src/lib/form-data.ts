import { z } from 'zod';
import type { FieldErrors } from './api/errors';

export function readForm<K extends string>(formData: FormData, keys: readonly K[]) {
  return Object.fromEntries(
    keys.map((key) => {
      const value = formData.get(key);
      return [key, typeof value === 'string' ? value : ''];
    }),
  ) as Record<K, string>;
}

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const { fieldErrors } = z.flattenError(error);
  return Object.fromEntries(
    Object.entries(fieldErrors)
      .filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && !!entry[1][0])
      .map(([field, messages]) => [field, messages[0]]),
  );
}
