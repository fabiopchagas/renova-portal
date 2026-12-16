import { z } from 'zod';
import { CANCEL_REASONS } from '../constants/cancel-reasons';

const subscriptionId = z.string().min(1);

export const changePlanSchema = z.object({
  subscriptionId,
  planId: z.string().min(1, 'Escolha um plano.'),
});

export const cancelSchema = z.object({
  subscriptionId,
  reason: z
    .union([z.enum(CANCEL_REASONS), z.literal('')], 'Escolha um motivo da lista.')
    .transform((value) => value || undefined),
});
