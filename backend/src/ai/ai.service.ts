import { Injectable, Logger, NotFoundException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai'
import { PrismaService } from '../prisma/prisma.service'

// gemini-2.0-flash is gone from the API; override with GEMINI_MODEL when this one retires.
const DEFAULT_MODEL = 'gemini-2.5-flash'

const LEVELS: Record<string, string> = {
  BACHELOR: 'studia I stopnia',
  MASTER: 'studia II stopnia',
  UNIFIED: 'jednolite studia magisterskie',
}

const pct = (v: number | null | undefined) => (v === null || v === undefined ? 'brak danych' : `${(v * 100).toFixed(1)}%`)
const pln = (v: number | null | undefined) => (v === null || v === undefined ? 'brak danych' : `${Math.round(v)} zł`)

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name)
  private model: GenerativeModel | null = null

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')

    if (apiKey) {
      const genAI = new GoogleGenerativeAI(apiKey)
      this.model = genAI.getGenerativeModel({
        model: this.configService.get<string>('GEMINI_MODEL') || DEFAULT_MODEL,
      })
    } else {
      this.logger.warn('GEMINI_API_KEY not set — AI features disabled')
    }
  }

  /** "Inteligentny poradnik": a guide to one field, from ELA data and the user's matura. */
  async getStudyGuide(params: { fieldSlug: string; universitySlug?: string; userId: number }): Promise<string> {
    if (!this.model) return 'Funkcja AI jest niedostępna — brakuje klucza API.'

    const field = await this.prisma.fieldOfStudy.findUnique({ where: { slug: params.fieldSlug } })
    if (!field) throw new NotFoundException('Field not found')

    const program = await this.prisma.universityProgram.findFirst({
      where: {
        fieldId: field.id,
        isActive: true,
        ...(params.universitySlug && { university: { slug: params.universitySlug } }),
      },
      include: {
        university: { select: { name: true } },
        employmentStats: { orderBy: { year: 'desc' }, take: 1 },
        yearlyStats: { where: { completionRate: { not: null } }, orderBy: { year: 'desc' }, take: 1 },
      },
      orderBy: { employmentStats: { _count: 'desc' } },
    })
    const scores = await this.prisma.userMaturaScore.findMany({ where: { userId: params.userId } })

    const e = program?.employmentStats[0]
    const y = program?.yearlyStats[0]
    const prompt = `Jesteś doradcą edukacyjnym dla polskiego ucznia szkoły średniej.
Kierunek studiów: ${field.name} (${LEVELS[field.level] ?? field.level})${field.domain ? `, ${field.domain}` : ''}
${program && params.universitySlug ? `Uczelnia: ${program.university.name}` : ''}
${scores.length ? `Wyniki maturalne ucznia: ${scores.map((s) => `${s.subject} (${s.level === 'EXTENDED' ? 'rozszerzony' : 'podstawowy'}) ${s.score}%`).join(', ')}` : ''}
${e ? `Dane ELA o absolwentach z roku ${e.year}: ${e.graduatesCount ?? '?'} absolwentów, mediana wynagrodzenia ${pln(e.medianSalary)}, ryzyko bezrobocia ${pct(e.unemploymentRisk)}, średni czas szukania pierwszej pracy ${e.avgJobSearchTimeMonths?.toFixed(1) ?? 'brak danych'} mies.` : ''}
${y ? `Studenci, którzy zaczęli w ${y.year}: dyplom do dwóch lat po terminie ${pct(y.completionRate)}, rezygnacja ${pct(y.dropoutRate)}.` : ''}

Przygotuj krótki, pomocny poradnik (do 300 słów) dla ucznia rozważającego ten kierunek. Uwzględnij:
1. Czego uczyć się na tym kierunku
2. Perspektywy zawodowe
3. Czy warto wybrać ten kierunek (na podstawie dostępnych danych)
4. Praktyczne porady

Odpowiadaj po polsku, zwykłym tekstem bez formatowania Markdown.`

    try {
      const result = await this.model.generateContent(prompt)
      return result.response.text() ?? 'Brak odpowiedzi od modelu AI.'
    } catch (error) {
      this.logger.error(`AI request failed: ${(error as Error).message}`)
      return 'Przepraszamy, wystąpił błąd podczas generowania poradnika.'
    }
  }

  async compareFields(fieldSlugs: string[]): Promise<string> {
    if (!this.model) return 'Funkcja AI jest niedostępna.'

    const fields = await this.prisma.fieldOfStudy.findMany({
      where: { slug: { in: fieldSlugs } },
      select: { name: true, level: true },
    })
    if (fields.length < 2) throw new NotFoundException('Fields not found')
    const names = fields.map((f) => `${f.name} (${LEVELS[f.level] ?? f.level})`)

    const prompt = `Porównaj następujące kierunki studiów dla polskiego ucznia szkoły średniej: ${names.join(', ')}.
Uwzględnij: rynek pracy, zarobki, trudność studiów, przyszłość zawodu. Bądź obiektywny i zwięzły (do 400 słów). Odpowiadaj po polsku, zwykłym tekstem bez formatowania Markdown.`

    try {
      const result = await this.model.generateContent(prompt)
      return result.response.text() ?? 'Brak odpowiedzi.'
    } catch (error) {
      this.logger.error(
        `AI compare request failed: ${(error as Error).message}`,
      )
      return 'Wystąpił błąd podczas generowania porównania.'
    }
  }

  async chat(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  ): Promise<string> {
    if (!this.model) return 'Funkcja AI jest niedostępna.'

    const systemInstruction =
      'Jesteś pomocnym doradcą edukacyjnym dla polskich uczniów szkół średnich, pomagającym w wyborze kierunku studiów. Odpowiadasz po polsku, zwięźle, zwykłym tekstem bez formatowania Markdown. Gdy nie znasz aktualnych progów lub terminów, mówisz to wprost i odsyłasz na stronę uczelni.'

    try {
      const history = messages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))

      const lastMessage = messages[messages.length - 1]
      const chat = this.model.startChat({
        systemInstruction: { role: 'system', parts: [{ text: systemInstruction }] },
        history,
      })

      const result = await chat.sendMessage(lastMessage.content)
      return result.response.text() ?? 'Brak odpowiedzi.'
    } catch (error) {
      this.logger.error(`AI chat request failed: ${(error as Error).message}`)
      return 'Wystąpił błąd podczas komunikacji z AI.'
    }
  }
}
