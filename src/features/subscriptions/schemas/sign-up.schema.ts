import { z } from 'zod';
import { emailField, optionalField, textField } from '@/lib/validation';

export const signUpSchema = z.object({
  name: textField({ min: 2, max: 120 }),
  email: emailField(),
  company: optionalField(textField({ max: 120 })),
});
