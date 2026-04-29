import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, Sparkles, Target } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Stepper } from '@/components/ui/Stepper'
import { PillRow } from '@/components/ui/PillRow'
import { ActionButton } from '@/components/ui/ActionButton'
import { PillarBadge } from '@/components/ui/PillarBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { useRollingAvg } from '@/hooks/useRollingAvg'
import { useReadiness } from '@/hooks/useReadiness'
import { useLogs } from '@/store/logs'
import { PILLARS, getPillar } from '@/data/pillars'
import { streamChat, buildSystemPrompt } from '@/lib/anthropic'
import { cn } from '@/lib/utils'
import type { PillarId } from '@/types'

type Context =
  | 'open-play'
  | '1v1'
  | 'counter'
  | 'pressing-trigger'
  | 'set-piece'
  | 'aerial'

const CONTEXT_OPTIONS: readonly { id: Context; label: string }[] = [
  { id: 'open-play', label: 'Open play' },
  { id: '1v1', label: '1v1' },
  { id: 'counter', label: 'Counter' },
  { id: 'pressing-trigger', label: 'Press trigger' },
  { id: 'set-piece', label: 'Set piece' },
  { id: 'aerial', label: 'Aerial' },
] as const

const CUE_CARDS: Record<Exclude<Context, 'open-play'>, readonly string[]> = {
  '1v1': [
    'Attack the front foot — never give the defender a clean stance',
    'First touch slightly across the body to open angles',
    'Eyes up before the second touch — read GK position',
  ],
  counter: [
    'Sprint the channel before tracking back — blade between CBs',
    'Demand the through ball with a hand signal early',
    'First-time finish far post if angle is tight',
  ],
  'pressing-trigger': [
    'Trigger: defender opens body to weak foot',
    'Curve run to cut the inside pass first',
    'After 4 seconds of press, recover shape — don\'t freelance',
  ],
  'set-piece': [
    'Late peel off the back of the marker',
    'Attack the near post first ball — drag defenders',
    'Rebounds: read GK\'s second movement, not the first',
  ],
  aerial: [
    'Time the jump on the ball, not the cross',
    'Use the standing leg to displace the defender',
    'Head down through the ball to direct it',
  ],
} as const

function pillarTone(avg: number): { color: string; tone: 'good' | 'warn' | 'bad' } {
  if (avg >= 4) return { color: '#4ade80', tone: 'good' }
  if (avg >= 3) return { color: '#fbbf24', tone: 'warn' }
  return { color: '#f87171', tone: 'bad' }
}

export function DecisionPage() {
  const rolling = useRollingAvg()
  const readiness = useReadiness()
  const matches = useLogs((s) => s.matches)
  const totalLogs = useLogs((s) => s.logs.length)

  const [context, setContext] = useState<Context | null>(null)
  const [pressIntensity, setPressIntensity] = useState(3)
  const [blockDepth, setBlockDepth] = useState(3)
  const [ballPressure, setBallPressure] = useState(3)
  const [script, setScript] = useState('')
  const [scriptStreaming, setScriptStreaming] = useState(false)
  const [scriptError, setScriptError] = useState<string | null>(null)

  const weakest = useMemo(() => {
    return PILLARS
      .map((p) => ({ id: p.id, avg: rolling.averages[p.id] ?? 0, label: p.label }))
      .filter((p) => rolling.count > 0 && p.avg < 3.5 && p.avg > 0)
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 2)
  }, [rolling])

  useEffect(() => {
    document.title = 'MLS Next Level — Decision'
  }, [])

  const dynamicCue = useMemo(() => {
    if (context !== 'open-play') return null
    const tilt =
      pressIntensity >= 4
        ? 'Beat the press: drop deeper to receive, then spin in behind'
        : pressIntensity <= 2
          ? 'They sit deep: pin the line, exploit blind sides on third-man combos'
          : 'Mixed press: scan twice, prefer touch into central pocket'
    const block =
      blockDepth >= 4
        ? 'Low block: combine in tight, demand cutbacks at the edge'
        : blockDepth <= 2
          ? 'High block: aggressive runs in behind, attack the GK\'s back foot'
          : 'Mid block: rotate with 8s — pull a CB out, run the gap'
    const pressure =
      ballPressure >= 4
        ? 'Limit touches — first-time hook to wide players, then arrive at the back post'
        : 'You have time — manipulate the CB before final action'
    return [tilt, block, pressure]
  }, [context, pressIntensity, blockDepth, ballPressure])

  async function generateScript() {
    setScript('')
    setScriptError(null)
    setScriptStreaming(true)
    let acc = ''

    const ctx = {
      readiness: readiness.score,
      band: readiness.band.label,
      pillarAvgs: rolling.averages as unknown as Record<string, number>,
      totalLogs,
      lastMatch: matches[0]
        ? `vs ${matches[0].opponent} ${matches[0].result} (${matches[0].overallRating}/10)`
        : 'no recent match',
      acwr: readiness.acwr,
      weakestPillar: rolling.weakestPillar ? getPillar(rolling.weakestPillar).label : 'unknown',
    }

    await streamChat(
      buildSystemPrompt(ctx),
      [],
      'Generate a 5-sentence first-person pre-match mental script for me. Specific to my data — focus on what I need to execute today, not generic advice. No headings, no bullets, just the script.',
      {
        onToken: (t) => {
          acc += t
          setScript(acc)
        },
        onDone: (full) => {
          setScript(full)
          setScriptStreaming(false)
        },
        onError: (e) => {
          setScriptError(e.message)
          setScriptStreaming(false)
        },
      },
    )
  }

  return (
    <div className="px-4 pb-28">
      <PageHeader title="Decision" subtitle="Pre-training intelligence" />

      <Card delay={0.05}>
        <SectionLabel
          trailing={
            <span className="text-[10px] text-ink-3 num">
              {rolling.count}/14 sessions
            </span>
          }
        >
          14-Session Rolling Average
        </SectionLabel>
        {rolling.count === 0 ? (
          <p className="text-sm text-ink-3 italic">
            Log your first session to start the rolling average.
          </p>
        ) : (
          <div className="space-y-2.5">
            {PILLARS.map((p) => {
              const v = rolling.averages[p.id] ?? 0
              const tone = pillarTone(v)
              return (
                <div key={p.id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <PillarBadge weight={p.weight} />
                      <span className="text-xs text-ink-1 font-bold">{p.label}</span>
                    </div>
                    <span className="num text-sm" style={{ color: tone.color }}>
                      {v.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-overlay overflow-hidden">
                    <motion.div
                      animate={{ width: `${(v / 5) * 100}%` }}
                      transition={{ duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: p.weight === 'core' ? '#d4ff00' : '#475569',
                      }}
                    />
                  </div>
                </div>
              )
            })}
            {rolling.count < 14 && (
              <p className="text-[11px] text-ink-3 mt-2">
                Log {14 - rolling.count} more session{14 - rolling.count === 1 ? '' : 's'} to fill the window.
              </p>
            )}
          </div>
        )}
      </Card>

      {weakest.map((w, i) => (
        <motion.div
          key={w.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 + i * 0.05 }}
          className="mt-3"
        >
          <Card noAnimate borderAccent className="!border-l-signal-warn">
            <div className="flex items-start gap-3">
              <Target size={16} className="text-signal-warn mt-0.5 shrink-0" />
              <div>
                <p className="micro-label" style={{ color: '#fbbf24' }}>
                  Focus area
                </p>
                <p className="text-sm font-bold text-ink-1">{w.label}</p>
                <p className="text-xs text-ink-2 mt-1">{drillFor(w.id)}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      ))}

      <div className="mt-4">
        <Card delay={0.15}>
          <SectionLabel>Game Context</SectionLabel>
          <PillRow
            scrollable
            options={CONTEXT_OPTIONS}
            value={context}
            onChange={(id) => setContext(id)}
          />

          {context === 'open-play' && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 space-y-3"
            >
              <Stepper label="Press intensity" value={pressIntensity} onChange={setPressIntensity} min={1} max={5} />
              <Stepper label="Block depth" value={blockDepth} onChange={setBlockDepth} min={1} max={5} />
              <Stepper label="Ball pressure" value={ballPressure} onChange={setBallPressure} min={1} max={5} />
              <CueCard cues={dynamicCue ?? []} />
            </motion.div>
          )}

          {context && context !== 'open-play' && (
            <div className="mt-4">
              <CueCard cues={[...CUE_CARDS[context]]} />
            </div>
          )}
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.2}>
          <SectionLabel
            trailing={
              <Sparkles size={12} className="text-accent" />
            }
          >
            Pre-Match Script
          </SectionLabel>
          {!script && !scriptStreaming && !scriptError && (
            <p className="text-sm text-ink-2 mb-3">
              Generate a personalized 5-sentence mental script using your current data.
            </p>
          )}
          {scriptStreaming && !script && (
            <div className="space-y-2 mb-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-3 rounded-full bg-surface-overlay animate-pulse-soft"
                  style={{ width: `${[80, 95, 70][i]}%` }}
                />
              ))}
            </div>
          )}
          {(script || scriptStreaming) && script && (
            <motion.p
              key={script.length}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              className="text-sm text-ink-1 italic leading-relaxed mb-3 whitespace-pre-wrap"
            >
              {script}
              {scriptStreaming && <span className="inline-block w-1 h-4 bg-accent ml-1 animate-pulse" />}
            </motion.p>
          )}
          {scriptError && (
            <p className="text-xs text-signal-bad mb-3">
              {scriptError}. Add ANTHROPIC_API_KEY to .env.local to enable.
            </p>
          )}
          <ActionButton
            variant={script ? 'secondary' : 'primary'}
            onClick={generateScript}
            disabled={scriptStreaming}
            className={cn('flex items-center justify-center gap-2', !script && 'w-full')}
          >
            <RefreshCw size={14} className={scriptStreaming ? 'animate-spin' : ''} />
            {scriptStreaming ? 'Generating…' : script ? 'Regenerate' : 'Generate Pre-Match Script'}
          </ActionButton>
        </Card>
      </div>
    </div>
  )
}

function CueCard({ cues }: { cues: readonly string[] }) {
  if (cues.length === 0) return null
  return (
    <div className="bg-surface border-l-4 border-accent p-3 rounded-r-lg">
      <p className="micro-label mb-2" style={{ color: '#d4ff00' }}>
        CF Trigger Cues
      </p>
      <ul className="space-y-1.5">
        {cues.map((c, i) => (
          <li key={i} className="text-sm text-ink-1 flex gap-2">
            <span className="text-accent">•</span>
            <span>{c}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function drillFor(id: PillarId): string {
  switch (id) {
    case 'positioning':
      return '6-yard box rotational receiving — open shape pre-touch, 30 reps each side.'
    case 'footwork':
      return 'Rapid line-cone weave with first-touch direction — 3 sets of 10 each foot.'
    case 'technique':
      return 'Wall finishes from cushioned set — both feet, 50 reps each.'
    case 'decision':
      return '2v1 in 10×15 box — 20-sec rounds, force one-touch decisions.'
    case 'spatial':
      return 'Scan-before-receive overload rondos — every receipt with 2 scans pre-touch.'
    case 'tactical':
      return 'Pressing trigger drill — coach calls trigger, you initiate, hold 6s of shape.'
  }
}
