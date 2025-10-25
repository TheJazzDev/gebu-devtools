import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { ZodError, ZodType } from 'zod';
import { ZOD_SCHEMA_KEY } from '../decorators';

@Injectable()
export class ZodValidationInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const schemas = this.reflector.get<ZodType | undefined>(
      ZOD_SCHEMA_KEY,
      context.getHandler(),
    );

    if (!schemas) return next.handle();

    const request = context.switchToHttp().getRequest();

    for (const [key, schema] of Object.entries(schemas)) {
      if (!schema) continue;
      try {
        schema.parse(request[key]);
      } catch (err) {
        if (err instanceof ZodError) {
          const formattedErrors = err.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          }));

          const primaryMessage =
            formattedErrors[0]?.message || 'Validation failed';

          throw new BadRequestException({
            statusCode: HttpStatus.BAD_REQUEST,
            message: primaryMessage,
            error: 'Bad Request',
            errors: formattedErrors,
            location: key,
          });
        }
        throw err;
      }
    }

    return next.handle();
  }
}
