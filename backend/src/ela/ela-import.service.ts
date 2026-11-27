import { Injectable, Logger, OnApplicationBootstrap, Optional } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Cron } from '@nestjs/schedule'
import { PrismaService } from '../prisma/prisma.service'
import { MetricsService } from '../metrics/metrics.service'
import { ElaImporter } from './ela-importer'

@Injectable()
export class ElaImportService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ElaImportService.name)
  private running = false

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Optional() private readonly metrics?: MetricsService,
  ) {}

  private get enabled() {
    return this.config.get('ELA_AUTO_IMPORT') === 'true'
  }

  async onApplicationBootstrap() {
    if (!this.enabled) return
    const imported = await this.prisma.universityProgram.count({ where: { elaId: { not: null } } })
    if (imported > 0) return
    this.logger.log('No ELA data yet: importing in the background')
    void this.importNow()
  }

  @Cron('0 4 3 * *')
  async scheduledImport() {
    if (this.enabled) await this.importNow()
  }

  async importNow() {
    if (this.running) return null
    this.running = true
    try {
      const summary = await new ElaImporter(this.prisma, (m) => this.logger.log(m)).run()
      this.metrics?.elaImportLastSuccess.set(Date.now() / 1000)
      this.metrics?.elaImportRows.set({ kind: 'employment' }, summary.employmentRows)
      this.metrics?.elaImportRows.set({ kind: 'cohort' }, summary.cohortRows)
      this.metrics?.elaImportRows.set({ kind: 'programs' }, summary.programs)
      return summary
    } catch (error) {
      this.logger.error(`ELA import failed: ${(error as Error).message}`)
      return null
    } finally {
      this.running = false
    }
  }
}
