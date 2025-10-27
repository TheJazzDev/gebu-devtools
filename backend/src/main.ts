import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ZodValidationInterceptor } from './common/validations/zod-validation.interceptor';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { LoggerService } from './logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  const logger = app.get(LoggerService);
  app.useLogger(logger);
  app.useGlobalFilters(new AllExceptionsFilter(logger));

  app.enableCors();
  app.setGlobalPrefix('api/v1');

  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(new ZodValidationInterceptor(reflector));

  await app.listen(4000);
  logger.log('Application is running on http://localhost:4000', 'Bootstrap');
}
bootstrap();
