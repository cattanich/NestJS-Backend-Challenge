import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  constructor(private readonly metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, path } = req;
    const start = Date.now();
    
    // Record metrics when the response finishes
    res.on('finish', () => {
      const { statusCode } = res;
      const duration = (Date.now() - start) / 1000; // convert to seconds
      
      // Record metrics
      this.metricsService.recordHttpRequest(method, path, statusCode);
      this.metricsService.recordHttpRequestDuration(method, path, statusCode, duration);
    });
    
    next();
  }
}
