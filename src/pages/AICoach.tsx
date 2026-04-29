import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Eraser, MessageSquare, Send } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { ActionButton } from '@/components/ui/ActionButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { useAICoach } from '@/hooks/useAICoach'
import { useReadiness } from '@/hooks/useReadiness'
import { useRollingAvg } from '@/hooks/useRollingAvg'
import { useLogs } from '@/store/logs'
import { getPillar } from '@/data/pillars'
import { cn } from '@/lib/utils'

const SUGGESTED = [
  "What's my weakest area right now?",
  'Give me a finishing drill for today.',
  'How should I prepare for tomorrow\'s match?',
  'Analyze my last match performance.',
] as const

export function AICoachPage() {
  const readiness = useReadiness()
  const rolling = useRollingAvg()
  const matches = useLogs((s) => s.matches)
  const totalLogs = useLogs((s) => s.logs.length)

  const playerCtx = useMemo(
    () => ({
      readiness: readiness.score,
      band: readiness.band.label,
      pillarAvgs: rolling.averages as unknown as Record<string, number>,
      totalLogs,
      lastMatch: matches[0]
        ? `vs ${matches[0].opponent} ${matches[0].result} (${matches[0].overallRating}/10)`
        : 'no recent match',
      acwr: readiness.acwr,
      weakestPillar: rolling.weakestPillar
        ? getPillar(rolling.weakestPillar).label
        : 'unknown',
    }),
    [readiness, rolling, matches, totalLogs],
  )

  const { messages, streaming, streamText, error, send, clear, available } = useAICoach({
    context: playerCtx,
  })
  const [input, setInput] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = 'MLS Next Level — AI Coach'
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, streamText])

  function submit() {
    if (!input.trim() || streaming) return
    void send(input.trim())
    setInput('')
  }

  if (!available) {
    return (
      <div className="px-4 pb-28">
        <PageHeader title="AI Coach" subtitle="Powered by Claude" />
        <Card>
          <div className="text-center py-6 px-4">
            <div className="h-12 w-12 rounded-full bg-surface-overlay flex items-center justify-center text-accent mx-auto mb-3">
              <MessageSquare size={20} />
            </div>
            <h3 className="text-base font-bold text-ink-0 mb-1">AI Coach unavailable.</h3>
            <p className="text-sm text-ink-2 max-w-xs mx-auto">
              Add your Anthropic API key to <span className="num text-accent">.env.local</span> as{' '}
              <span className="num text-accent">ANTHROPIC_API_KEY</span> to enable Claude-powered coaching.
            </p>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-1px)]">
      <div className="px-4">
        <PageHeader
          title="AI Coach"
          subtitle="Powered by Claude"
          trailing={
            messages.length > 0 && (
              <button
                onClick={() => setConfirmClear(true)}
                className="text-xs font-bold text-ink-3 hover:text-signal-bad mt-3 flex items-center gap-1"
              >
                <Eraser size={12} /> Clear
              </button>
            )
          }
        />
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-2 space-y-3">
        {messages.length === 0 && (
          <Card noAnimate>
            <p className="micro-label mb-3">Suggested prompts</p>
            <div className="space-y-2">
              {SUGGESTED.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setInput(s)
                  }}
                  className="w-full text-left bg-surface-overlay hover:bg-surface text-sm text-ink-1 rounded-lg p-3 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-ink-3 italic mt-4 text-center">
              Your readiness, pillar averages, and last match are passed in automatically.
            </p>
          </Card>
        )}

        {messages.map((m, i) => (
          <Bubble key={i} role={m.role}>
            {m.content}
          </Bubble>
        ))}
        {streaming && streamText && <Bubble role="assistant">{streamText}<TypingCaret /></Bubble>}
        {streaming && !streamText && (
          <div className="flex justify-start">
            <div className="bg-surface-overlay rounded-2xl rounded-bl-sm p-3 inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse [animation-delay:0.15s]" />
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse [animation-delay:0.3s]" />
            </div>
          </div>
        )}
        {error && (
          <Card noAnimate className="!border-signal-bad/40">
            <p className="text-xs text-signal-bad">{error}</p>
            <p className="text-[11px] text-ink-3 mt-1">
              Add ANTHROPIC_API_KEY to .env.local and restart the dev server.
            </p>
          </Card>
        )}
      </div>

      {confirmClear && (
        <div className="fixed inset-0 z-50 bg-ink-6/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <Card noAnimate className="max-w-sm w-full">
            <h3 className="text-base font-bold text-ink-0 mb-1">Clear chat history?</h3>
            <p className="text-sm text-ink-2 mb-4">
              This deletes the entire conversation. The coach won't remember anything from before.
            </p>
            <div className="flex gap-2">
              <ActionButton variant="secondary" onClick={() => setConfirmClear(false)} className="flex-1">
                Cancel
              </ActionButton>
              <ActionButton
                variant="danger"
                onClick={() => {
                  clear()
                  setConfirmClear(false)
                }}
                className="flex-1"
              >
                Clear
              </ActionButton>
            </div>
          </Card>
        </div>
      )}

      <div className="px-4 pb-3 border-t border-surface-overlay bg-ink-6 pt-3">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            rows={1}
            placeholder="Ask your coach…"
            className="flex-1 bg-surface-overlay rounded-xl px-3 py-2.5 text-sm text-ink-1 placeholder:text-ink-3 outline-none resize-none max-h-32 focus:ring-1 focus:ring-accent/50"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={submit}
            disabled={!input.trim() || streaming}
            className={cn(
              'h-10 w-10 rounded-xl flex items-center justify-center transition-colors',
              input.trim() && !streaming
                ? 'bg-accent text-ink-6'
                : 'bg-surface-overlay text-ink-3 cursor-not-allowed',
            )}
          >
            <Send size={16} />
          </motion.button>
        </div>
        <div className="h-[68px]" />
      </div>
    </div>
  )
}

function Bubble({ role, children }: { role: 'user' | 'assistant'; children: React.ReactNode }) {
  const isUser = role === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
    >
      <div
        onContextMenu={(e) => {
          e.preventDefault()
          if (typeof children === 'string') {
            navigator.clipboard.writeText(children).catch(() => {})
          }
        }}
        className={cn(
          'max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap',
          isUser
            ? 'bg-accent text-ink-6 rounded-br-sm'
            : 'bg-surface-overlay text-ink-1 rounded-bl-sm',
        )}
      >
        {children}
      </div>
    </motion.div>
  )
}

function TypingCaret() {
  return <span className="inline-block w-1 h-4 bg-current opacity-70 ml-1 align-middle animate-pulse" />
}
