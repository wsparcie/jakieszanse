import { PrismaClient } from '@prisma/client'
import { NewsImportService } from './news-import.service'

/*
 * One-off real-news import, e.g. inside the backend container:
 *   NEWS_FEEDS="https://...,https://..." node dist/news/import.cli.js
 * With NEWS_FEEDS unset it does nothing.
 */
async function main() {
  const prisma = new PrismaClient()
  try {
    const config = { get: (key: string) => process.env[key] } as any
    await new NewsImportService(prisma as any, config).importNow()
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
