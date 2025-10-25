import { z } from 'zod';

export const createUserSchema = z
  .object({
    userName: z
      .string()
      .min(4, 'User name cannout be less then 4 characters')
      .optional(),
    email: z.email('Invalid email address'),
    password: z.string('Password must be at least 8 characters long').min(8),
  })
  .strict();

export const updateUserSchema = createUserSchema.partial().strict();

export const paramSchema = z
  .object({
    id: z.uuid('Invalid UUID format'),
  })
  .strict();
