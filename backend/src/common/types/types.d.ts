import { ZodSchema } from 'zod';

declare global {
  type ZodRequestSchemas = {
    body?: ZodSchema;
    query?: ZodSchema;
    params?: ZodSchema;
  };
}

export {};
