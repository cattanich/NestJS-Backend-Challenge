import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { TasksModule } from './tasks/tasks.module';
import { AuthModule } from './auth/auth.module';
import { LoggerModule } from './logger/logger.module';
import { MetricsModule } from './metrics/metrics.module';
import { Task } from './tasks/entities/task.entity';
import { User } from './auth/entities/user.entity';
import { LoggerMiddleware } from './logger/logger.middleware';
import { MetricsMiddleware } from './metrics/metrics.middleware';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    
    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 3306),
        username: configService.get('DB_USERNAME', 'root'),
        password: configService.get('DB_PASSWORD', 'password'),
        database: configService.get('DB_DATABASE', 'todo_app'),
        entities: [Task, User],
        synchronize: configService.get('NODE_ENV') !== 'production',
      }),
    }),
    
    // Rate limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            limit: configService.get<number>('THROTTLE_LIMIT', 10),
            ttl: configService.get<number>('THROTTLE_TTL', 60) * 1000, // Convert to milliseconds
          },
        ],
      }),
    }),
    
    // Application modules
    TasksModule,
    AuthModule,
    LoggerModule,
    MetricsModule,
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(LoggerMiddleware, MetricsMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
