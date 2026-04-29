import { useCallback, useRef, useState } from 'react'
import { useLocalStorage, STORAGE_KEYS } from '@/lib/storage'
import { buildSystemPrompt, streamChat, HAS_AI, type PlayerContext } from '@/lib/anthropic'
import type { ChatMessage } from '@/types'

interface UseAICoachOptions {
  context: PlayerContext
}

export function useAICoach({ context }: UseAICoachOptions) {
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>(STORAGE_KEYS.chat, [])
  const [streaming, setStreaming] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const send = useCallback(
    async (userMessage: string) => {
      if (!userMessage.trim() || streaming) return
      setError(null)
      setStreaming(true)
      setStreamText('')

      const userMsg: ChatMessage = { role: 'user', content: userMessage, ts: new Date().toISOString() }
      setMessages((prev) => [...prev, userMsg])

      const ctrl = new AbortController()
      abortRef.current = ctrl
      const sys = buildSystemPrompt(context)

      let acc = ''
      await streamChat(
        sys,
        messages,
        userMessage,
        {
          onToken: (t) => {
            acc += t
            setStreamText(acc)
          },
          onDone: (full) => {
            setMessages((prev) => [
              ...prev,
              { role: 'assistant', content: full, ts: new Date().toISOString() },
            ])
            setStreamText('')
            setStreaming(false)
          },
          onError: (e) => {
            setError(e.message || 'AI request failed')
            setStreamText('')
            setStreaming(false)
          },
        },
        ctrl.signal,
      )
    },
    [streaming, messages, context, setMessages],
  )

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    setStreaming(false)
    setStreamText('')
  }, [])

  const clear = useCallback(() => {
    setMessages([])
    setError(null)
  }, [setMessages])

  return {
    messages,
    streaming,
    streamText,
    error,
    send,
    cancel,
    clear,
    available: HAS_AI,
  }
}
