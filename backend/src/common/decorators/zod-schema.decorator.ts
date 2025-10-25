import { SetMetadata } from '@nestjs/common';

export const ZOD_SCHEMA_KEY = 'zod:schema';

export const ZodSchemaDecorator = (schema: ZodRequestSchemas) =>
  SetMetadata(ZOD_SCHEMA_KEY, schema);
