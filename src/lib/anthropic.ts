import type { ChatMessage } from '@/types'

export const AI_MODEL = 'claude-sonnet-4-20250514'

export interface PlayerContext {
  readiness: number
  band: string
  pillarAvgs: Record<string, number>
  totalLogs: number
  lastMatch: string
  acwr: number | null
  weakestPillar: string
}

export function buildSystemPrompt(ctx: PlayerContext): string {
  const pillarLines = Object.entries(ctx.pillarAvgs)
    .map(([k, v]) => `  - ${k}: ${v.toFixed(2)}/5`)
    .join('\n')

  return `You are an elite youth soccer performance coach specializing in Center Forwards.
You are coaching a U15 CF competing at MLS Next (MLS 2) level for Long Island SC
in the AD Tri-State division.

The player's current data:
- Readiness Score: ${ctx.readiness}/100 (${ctx.band})
- 14-Session Pillar Averages:
${pillarLines || '  (no sessions logged yet)'}
- Sessions Logged: ${ctx.totalLogs}
- Last Match: ${ctx.lastMatch}
- ACWR: ${ctx.acwr ?? 'insufficient data'}
- Weakest Pillar: ${ctx.weakestPillar}

Coaching style:
- Direct, technical, elite standard
- Short messages — maximum 3 paragraphs
- Always tie advice to specific training actions
- Reference elite CF comparisons when relevant (Lewandowski, Haaland, Kane, Brobbey, Müller)
- Never give generic fitness advice — always CF-position specific
- Use soccer terminology accurately
- When asked about a drill, give the full drill: setup, reps, progression`
}

export const HAS_AI =
  typeof window !== 'undefined' &&
  // proxy is available in dev; client checks via env flag too for production
  (Boolean(import.meta.env.VITE_AI_ENABLED) || import.meta.env.DEV)

export interface StreamCallbacks {
  onToken: (text: string) => void
  onDone: (full: string) => void
  onError: (err: Error) => void
}

export async function streamChat(
  systemPrompt: string,
  history: ChatMessage[],
  userMessage: string,
  cb: StreamCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  let response: Response
  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        model: AI_MODEL,
        max_tokens: 600,
        system: systemPrompt,
        stream: true,
        messages: [
          ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          { role: 'user', content: userMessage },
        ],
      }),
    })
  } catch (err) {
    cb.onError(err as Error)
    return
  }

  if (!response.ok || !response.body) {
    cb.onError(new Error(`AI request failed (${response.status})`))
    return
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let full = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const payload = line.slice(6).trim()
        if (!payload || payload === '[DONE]') continue
        try {
          const evt = JSON.parse(payload)
          if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
            const t = evt.delta.text as string
            full += t
            cb.onToken(t)
          }
        } catch {
          // ignore malformed line
        }
      }
    }
    cb.onDone(full)
  } catch (err) {
    cb.onError(err as Error)
  }
}
