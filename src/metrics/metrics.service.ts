import { Injectable } from '@nestjs/common';
import { register, Counter, Gauge, Histogram } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly httpRequestsTotal: Counter;
  private readonly httpRequestDuration: Histogram;
  private readonly tasksTotal: Gauge;
  private readonly tasksByStatusTotal: Gauge;

  constructor() {
    // Clear any existing metrics to avoid duplications
    register.clear();

    // HTTP metrics
    this.httpRequestsTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'path', 'status'],
    });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'path', 'status'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
    });

    // Application-specific metrics
    this.tasksTotal = new Gauge({
      name: 'tasks_total',
      help: 'Total number of tasks',
    });

    this.tasksByStatusTotal = new Gauge({
      name: 'tasks_by_status_total',
      help: 'Total number of tasks by status',
      labelNames: ['status'],
    });
  }

  // HTTP metrics
  recordHttpRequest(method: string, path: string, status: number): void {
    this.httpRequestsTotal.inc({ method, path, status });
  }

  recordHttpRequestDuration(method: string, path: string, status: number, duration: number): void {
    this.httpRequestDuration.observe({ method, path, status }, duration);
  }

  // Task metrics
  setTasksTotal(count: number): void {
    this.tasksTotal.set(count);
  }

  setTasksByStatusTotal(status: string, count: number): void {
    this.tasksByStatusTotal.set({ status }, count);
  }

  // Get all metrics in Prometheus format
  getMetrics(): Promise<string> {
    return register.metrics();
  }

  // Reset all metrics (useful for testing)
  resetMetrics(): void {
    register.resetMetrics();
  }
}
