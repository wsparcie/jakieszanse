import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Cron } from '@nestjs/schedule'
import { PrismaService } from '../prisma/prisma.service'
import { ElaImporter } from './ela-importer'

/**
 * With ELA_AUTO_IMPORT=true: the first import runs right after start when the database has
 * no ELA data yet, and a monthly run picks up new releases. ELA publishes about once a year,
 * so the monthly run mostly rewrites the same numbers.
 */
@Injectable()
export class ElaImportService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ElaImportService.name)
  private running = false

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private get enabled() {
    return this.config.get('ELA_AUTO_IMPORT') === 'true'
  }

  async onApplicationBootstrap() {
    if (!this.enabled) return
    const imported = await this.prisma.universityProgram.count({ where: { elaId: { not: null } } })
    if (imported > 0) return
    this.logger.log('No ELA data yet: importing in the background')
    // Not awaited: the API serves (sample data) while the import runs, about a minute.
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
      return await new ElaImporter(this.prisma, (m) => this.logger.log(m)).run()
    } catch (error) {
      this.logger.error(`ELA import failed: ${(error as Error).message}`)
      return null
    } finally {
      this.running = false
    }
  }
}
