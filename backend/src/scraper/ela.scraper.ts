import { Injectable, Logger } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import axios from 'axios'
import { PrismaService } from '../prisma/prisma.service'

const ELA_API_BASE = 'https://ela.nauka.gov.pl/api'

@Injectable()
export class ElaScraperService {
  private readonly logger = new Logger(ElaScraperService.name)

  constructor(private prisma: PrismaService) {}

  /**
   * Fetch employment data from the ELA API for a given field/university combination.
   * ELA (Ekonomiczne Losy Absolwentów) - official graduate employment data from the Ministry of Science.
   */
  async fetchElaStats(params: {
    fieldCode?: string
    universityId?: number
    year?: number
  }) {
    try {
      const response = await axios.get(`${ELA_API_BASE}/graduates`, {
        params: {
          fieldCode: params.fieldCode,
          year: params.year ?? new Date().getFullYear() - 1,
        },
        timeout: 30000,
        headers: { Accept: 'application/json' },
      })
      return response.data
    } catch (error) {
      this.logger.error(
        `Failed to fetch ELA stats: ${(error as Error).message}`,
      )
      return null
    }
  }

  /**
   * Download and store source data files from ELA.
   * Files are available at https://ela.nauka.gov.pl/pl/experts/source-data
   */
  async downloadSourceData(year: number) {
    try {
      const url = `${ELA_API_BASE}/source-data/${year}`
      const response = await axios.get(url, { timeout: 60000 })
      this.logger.log(`Downloaded ELA source data for year ${year}`)
      return response.data
    } catch (error) {
      this.logger.error(
        `Failed to download ELA source data: ${(error as Error).message}`,
      )
      return null
    }
  }

  /**
   * Ingest employment stats CSV/JSON data into the database.
   * Called after downloading source data.
   */
  async ingestEmploymentData(
    records: Array<{
      programId: number
      year: number
      medianSalary?: number
      unemploymentRisk?: number
      avgJobSearchTimeMonths?: number
      workingInFirstYearPct?: number
      relativeWageIndex?: number
      p25Salary?: number
      p75Salary?: number
    }>,
  ) {
    let count = 0
    for (const record of records) {
      await this.prisma.employmentStats.upsert({
        where: {
          programId_year: { programId: record.programId, year: record.year },
        },
        update: {
          medianSalary: record.medianSalary,
          unemploymentRisk: record.unemploymentRisk,
          avgJobSearchTimeMonths: record.avgJobSearchTimeMonths,
          workingInFirstYearPct: record.workingInFirstYearPct,
          relativeWageIndex: record.relativeWageIndex,
          p25Salary: record.p25Salary,
          p75Salary: record.p75Salary,
        },
        create: record,
      })
      count++
    }
    this.logger.log(`Ingested ${count} employment stat records`)
    return count
  }

  /**
   * Weekly scheduled job to refresh ELA data.
   */
  @Cron(CronExpression.EVERY_WEEK)
  async scheduledRefresh() {
    this.logger.log('Starting scheduled ELA data refresh...')
    const currentYear = new Date().getFullYear()
    await this.downloadSourceData(currentYear - 1)
    this.logger.log('Scheduled ELA data refresh complete')
  }
}
