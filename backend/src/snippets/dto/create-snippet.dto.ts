import { z } from 'zod';

export const createSnippetSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  code: z.string().min(1),
  language: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export type CreateSnippetDto = z.infer<typeof createSnippetSchema>;