import {
  Catch,
  ArgumentsHost,
  HttpStatus,
  HttpException,
  ExceptionFilter,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LoggerService } from './logger/logger.service';
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from '@prisma/client/runtime/library';

type ErrorResponse = {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path: string;
  errors?: Array<{ field: string; message: string }>;
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(AllExceptionsFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error = 'Internal Server Error';
    let validationErrors: Array<{ field: string; message: string }> | undefined;

    // Handle HttpException (includes BadRequestException, NotFoundException, etc.)
    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
        error = exception.name
          .replace('Exception', '')
          .replace(/([A-Z])/g, ' $1')
          .trim();
      } else if (typeof exceptionResponse === 'object') {
        const response = exceptionResponse as any;

        // Handle NestJS validation errors (class-validator)
        message = response.message || exception.message;
        error =
          response.error ||
          exception.name
            .replace('Exception', '')
            .replace(/([A-Z])/g, ' $1')
            .trim();

        // Extract validation errors if they exist
        if (response.errors && Array.isArray(response.errors)) {
          validationErrors = response.errors.map((err: any) => ({
            field: err.path || err.property || 'unknown',
            message:
              err.message ||
              err.constraints?.[Object.keys(err.constraints)[0]] ||
              'Validation failed',
          }));
        }

        // Handle single message array (common NestJS format)
        if (Array.isArray(message)) {
          validationErrors = message.map((msg: string) => ({
            field: 'unknown',
            message: msg,
          }));
          message = 'Validation failed';
        }
      }
    }
    // Handle Prisma validation errors
    else if (exception instanceof PrismaClientValidationError) {
      statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
      message = 'Invalid data provided to database';
      error = 'Validation Error';

      this.logger.error(
        `Prisma Validation Error: ${exception.message}`,
        exception.stack,
      );
    }
    // Handle Prisma known request errors
    else if (exception instanceof PrismaClientKnownRequestError) {
      statusCode = HttpStatus.BAD_REQUEST;
      error = 'Database Error';

      switch (exception.code) {
        case 'P2002':
          // Unique constraint violation
          const field = exception.meta?.target as string[] | undefined;
          message = field
            ? `${field.join(', ')} already exists`
            : 'Unique constraint violation';
          statusCode = HttpStatus.CONFLICT;
          error = 'Conflict';

          if (field) {
            validationErrors = field.map((f) => ({
              field: f,
              message: `${f} must be unique`,
            }));
          }
          break;

        case 'P2025':
          message = 'Record not found';
          statusCode = HttpStatus.NOT_FOUND;
          error = 'Not Found';
          break;

        case 'P2003':
          message = 'Foreign key constraint failed';
          statusCode = HttpStatus.BAD_REQUEST;
          error = 'Bad Request';
          break;

        case 'P2014':
          message = 'Invalid ID provided';
          statusCode = HttpStatus.BAD_REQUEST;
          error = 'Bad Request';
          break;

        default:
          message = 'Database operation failed';
      }

      this.logger.error(
        `Prisma Error ${exception.code}: ${exception.message}`,
        exception.stack,
      );
    }
    // Handle generic errors
    else if (exception instanceof Error) {
      message = exception.message || 'An unexpected error occurred';
      error = exception.name || 'Internal Server Error';

      this.logger.error(
        `Unhandled Error: ${exception.message}`,
        exception.stack,
      );
    }

    // Build clean error response
    const errorResponse: ErrorResponse = {
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Only include validation errors if they exist
    if (validationErrors && validationErrors.length > 0) {
      errorResponse.errors = validationErrors;
    }

    // Log the error
    this.logger.error(
      `${request.method} ${request.url} → ${statusCode} ${error}: ${message}`,
    );

    // Send response
    response.status(statusCode).json(errorResponse);
  }
}
