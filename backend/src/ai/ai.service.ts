import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai'

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name)
  private model: GenerativeModel | null = null

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')

    if (apiKey) {
      const genAI = new GoogleGenerativeAI(apiKey)
      this.model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    } else {
      this.logger.warn('GEMINI_API_KEY not set — AI features disabled')
    }
  }

  async getStudyGuide(params: {
    fieldName: string
    universityName?: string
    userMaturaScores?: Array<{ subject: string; score: number }>
    employmentStats?: any
  }): Promise<string> {
    if (!this.model) return 'Funkcja AI jest niedostępna — brakuje klucza API.'

    const prompt = `Jesteś doradcą edukacyjnym dla polskiego ucznia szkoły średniej.
Kierunek studiów: ${params.fieldName}
${params.universityName ? `Uczelnia: ${params.universityName}` : ''}
${params.userMaturaScores ? `Wyniki maturalne ucznia: ${JSON.stringify(params.userMaturaScores)}` : ''}
${params.employmentStats ? `Dane o zatrudnieniu absolwentów: mediana wynagrodzenia ${params.employmentStats.medianSalary} PLN, ryzyko bezrobocia ${(params.employmentStats.unemploymentRisk * 100).toFixed(1)}%` : ''}

Przygotuj krótki, pomocny poradnik (do 300 słów) dla ucznia rozważającego ten kierunek. Uwzględnij:
1. Czego uczyć się na tym kierunku
2. Perspektywy zawodowe
3. Czy warto wybrać ten kierunek (na podstawie dostępnych danych)
4. Praktyczne porady

Odpowiadaj po polsku.`

    try {
      const result = await this.model.generateContent(prompt)
      return result.response.text() ?? 'Brak odpowiedzi od modelu AI.'
    } catch (error) {
      this.logger.error(`AI request failed: ${(error as Error).message}`)
      return 'Przepraszamy, wystąpił błąd podczas generowania poradnika.'
    }
  }

  async compareFields(fieldNames: string[]): Promise<string> {
    if (!this.model) return 'Funkcja AI jest niedostępna.'

    const prompt = `Porównaj następujące kierunki studiów dla polskiego ucznia szkoły średniej: ${fieldNames.join(', ')}.
Uwzględnij: rynek pracy, zarobki, trudność studiów, przyszłość zawodu. Bądź obiektywny i zwięzły (do 400 słów). Odpowiadaj po polsku.`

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
      'Jesteś pomocnym doradcą edukacyjnym dla polskich uczniów szkół średnich, pomagającym w wyborze kierunku studiów. Odpowiadasz po polsku.'

    try {
      const history = messages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))

      const lastMessage = messages[messages.length - 1]
      const chat = this.model.startChat({
        systemInstruction,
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
