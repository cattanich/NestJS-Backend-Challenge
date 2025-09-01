import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as winston from 'winston';
import 'winston-mongodb';

@Injectable()
export class LoggerService implements NestLoggerService {
  private logger: winston.Logger;

  constructor(private configService: ConfigService) {
    const logDir = this.configService.get('LOG_DIR', 'logs');
    const mongoUri = this.configService.get('MONGO_URI', 'mongodb://localhost:27017/todo_logs');
    
    // Create the logger instance
    this.logger = winston.createLogger({
      level: this.configService.get('LOG_LEVEL', 'info'),
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
      defaultMeta: { service: 'todo-api' },
      transports: [
        // Console transport
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple(),
          ),
        }),
        
        // File transport for all logs
        new winston.transports.File({ 
          filename: `${logDir}/combined.log` 
        }),
        
        // File transport for error logs
        new winston.transports.File({ 
          filename: `${logDir}/error.log`,
          level: 'error',
        }),
        
        // MongoDB transport
        new winston.transports.MongoDB({
          db: mongoUri,
          collection: 'logs',
          options: { useUnifiedTopology: true },
        }),
      ],
    });
  }

  log(message: string, context?: string): void {
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: string): void {
    this.logger.error(message, { trace, context });
  }

  warn(message: string, context?: string): void {
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: string): void {
    this.logger.debug(message, { context });
  }

  verbose(message: string, context?: string): void {
    this.logger.verbose(message, { context });
  }
}
