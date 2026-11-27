import { Injectable, OnModuleInit } from '@nestjs/common'
import * as client from 'prom-client'

@Injectable()
export class MetricsService implements OnModuleInit {
  private readonly registry: client.Registry
  readonly httpRequestsTotal: client.Counter<string>
  readonly httpRequestDuration: client.Histogram<string>
  readonly activeConnections: client.Gauge<string>
  readonly dbQueryDuration: client.Histogram<string>
  readonly aiRequestsTotal: client.Counter<string>
  readonly elaImportLastSuccess: client.Gauge<string>
  readonly elaImportRows: client.Gauge<string>

  constructor() {
    this.registry = new client.Registry()
    client.collectDefaultMetrics({ register: this.registry })

    this.httpRequestsTotal = new client.Counter({
      name: 'jakieszanse_http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status'],
      registers: [this.registry],
    })

    this.httpRequestDuration = new client.Histogram({
      name: 'jakieszanse_http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
      registers: [this.registry],
    })

    this.activeConnections = new client.Gauge({
      name: 'jakieszanse_active_connections',
      help: 'Number of active connections',
      registers: [this.registry],
    })

    this.dbQueryDuration = new client.Histogram({
      name: 'jakieszanse_db_query_duration_seconds',
      help: 'Duration of database queries in seconds',
      labelNames: ['operation', 'model'],
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
      registers: [this.registry],
    })

    this.aiRequestsTotal = new client.Counter({
      name: 'jakieszanse_ai_requests_total',
      help: 'AI requests by endpoint and outcome',
      labelNames: ['endpoint', 'outcome'],
      registers: [this.registry],
    })

    this.elaImportLastSuccess = new client.Gauge({
      name: 'jakieszanse_ela_import_last_success_timestamp_seconds',
      help: 'Unix time of the last successful ELA import',
      registers: [this.registry],
    })

    this.elaImportRows = new client.Gauge({
      name: 'jakieszanse_ela_import_rows',
      help: 'Rows written by the last ELA import, by kind',
      labelNames: ['kind'],
      registers: [this.registry],
    })
  }

  onModuleInit() {}

  async getMetrics(): Promise<string> {
    return this.registry.metrics()
  }

  getContentType(): string {
    return this.registry.contentType
  }
}
