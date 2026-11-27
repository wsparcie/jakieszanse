import client from './client'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface AiResponse {
  text: string
  disclaimer: string
}

const withDisclaimer = (r: AiResponse) =>
  [r.text, r.disclaimer].filter(Boolean).join('\n\n')

// Answers can take a while; the default 15 s client timeout is too short.
const AI_TIMEOUT = 60_000

export const aiApi = {
  chat: (messages: ChatMessage[]) =>
    client
      .post<AiResponse>('/ai/chat', { messages }, { timeout: AI_TIMEOUT })
      .then((r) => withDisclaimer(r.data)),

  guide: (fieldSlug: string, universitySlug?: string) =>
    client
      .post<AiResponse>('/ai/guide', { fieldSlug, universitySlug }, { timeout: AI_TIMEOUT })
      .then((r) => withDisclaimer(r.data)),
}
