import { z } from 'zod';

export const updateUserSchema = z.object({
  userName: z.string().min(2).max(50).optional(),
  avatar: z.url().optional(),
});

export type UpdateUserDto = z.infer<typeof updateUserSchema>;
