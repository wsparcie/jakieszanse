import client from './client'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// Answers can take a while; the default 15 s client timeout is too short.
const AI_TIMEOUT = 60_000

export const aiApi = {
  chat: (messages: ChatMessage[]) =>
    client.post<{ text: string }>('/ai/chat', { messages }, { timeout: AI_TIMEOUT }).then((r) => r.data.text),

  guide: (fieldSlug: string, universitySlug?: string) =>
    client
      .post<{ text: string }>('/ai/guide', { fieldSlug, universitySlug }, { timeout: AI_TIMEOUT })
      .then((r) => r.data.text),
}
