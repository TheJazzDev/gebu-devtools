import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { DatabaseModule } from './database/database.module';
import { SnippetsModule } from './snippets/snippets.module';
// import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
// import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from './logger/logger.module';
import { LoggerService } from './logger/logger.service';
import { AllExceptionsFilter } from './all-exceptions.filter';

// const isProduction = process.env.NODE_ENV === 'production';

@Module({
  imports: [
    UsersModule,
    SnippetsModule,
    DatabaseModule,
    LoggerModule,
    // ...(isProduction
    //   ? [
    //       ThrottlerModule.forRoot([
    //         {
    //           name: 'short-term',
    //           ttl: 1000, // 1 second
    //           limit: 5,
    //         },
    //         {
    //           name: 'long-term',
    //           ttl: 60000, // 1 minute
    //           limit: 100,
    //         },
    //       ]),
    //     ]
    //   : []),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    LoggerService,
    {
      provide: 'APP_FILTER',
      useClass: AllExceptionsFilter,
    },
    // ...(isProduction
    //   ? [
    //       {
    //         provide: APP_GUARD,
    //         useClass: ThrottlerGuard,
    //       },
    //     ]
    //   : []),
  ],
})
export class AppModule {}
