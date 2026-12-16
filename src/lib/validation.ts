import { z } from 'zod';
import { ptBR } from 'zod/locales';

z.config(ptBR());

export const VALIDATION_MESSAGES = {
  required: 'Campo obrigatório.',
  minLength: (min: number) => `Use pelo menos ${min} caracteres.`,
  maxLength: (max: number) => `Use no máximo ${max} caracteres.`,
  email: 'Informe um e-mail válido.',
};

interface TextLimits {
  min?: number;
  max?: number;
}

export const textField = ({ min = 1, max = Infinity }: TextLimits = {}) =>
  z
    .string(VALIDATION_MESSAGES.required)
    .trim()
    .min(1, VALIDATION_MESSAGES.required)
    .min(min, VALIDATION_MESSAGES.minLength(min))
    .max(max, VALIDATION_MESSAGES.maxLength(max));

export const optionalField = <T>(field: z.ZodType<T, string>) =>
  z
    .string()
    .trim()
    .transform((value) => value || null)
    .pipe(field.nullable());

export const emailField = () =>
  textField()
    .pipe(z.email(VALIDATION_MESSAGES.email))
    .transform((value) => value.toLowerCase());
