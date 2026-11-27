import { PrismaClient } from '@prisma/client'
import { NewsImportService } from './news-import.service'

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
