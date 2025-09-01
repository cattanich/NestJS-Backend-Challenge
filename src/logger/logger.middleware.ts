import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerService } from './logger.service';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private readonly loggerService: LoggerService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') || '';
    
    // Log the request
    this.loggerService.log(
      `${method} ${originalUrl} - ${ip} - ${userAgent}`,
      'HTTP',
    );
    
    // Get the original timestamp for calculating the response time
    const start = Date.now();
    
    // Add an event listener for when the response finishes
    res.on('finish', () => {
      const { statusCode } = res;
      const contentLength = res.get('content-length') || 0;
      const responseTime = Date.now() - start;
      
      // Log the response
      this.loggerService.log(
        `${method} ${originalUrl} ${statusCode} ${contentLength} - ${responseTime}ms`,
        'HTTP',
      );
    });
    
    next();
  }
}
