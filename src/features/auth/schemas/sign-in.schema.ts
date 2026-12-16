import { z } from 'zod';
import { emailField } from '@/lib/validation';

export const signInSchema = z.object({ email: emailField() });
