import { PrismaClient } from '@prisma/client'
import { ElaImporter } from './ela-importer'

/*
 * One-off ELA import, e.g. inside the backend container:
 *   node dist/ela/import.cli.js
 *   node dist/ela/import.cli.js --graduates ./graduates-major-data.csv --students ./students-major-data.csv --no-radon
 * Without paths it downloads the current files from ela.nauka.gov.pl (about 290 MB).
 */
async function main() {
  const args = process.argv.slice(2)
  const value = (flag: string) => {
    const i = args.indexOf(flag)
    return i >= 0 ? args[i + 1] : undefined
  }

  const prisma = new PrismaClient()
  try {
    await new ElaImporter(prisma).run({
      graduates: value('--graduates'),
      students: value('--students'),
      radon: !args.includes('--no-radon'),
    })
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
