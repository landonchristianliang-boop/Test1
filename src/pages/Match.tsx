import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ChevronLeft, Plus, Trophy } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ActionButton } from '@/components/ui/ActionButton'
import { Stepper } from '@/components/ui/Stepper'
import { PageHeader } from '@/components/ui/PageHeader'
import { PillRow } from '@/components/ui/PillRow'
import { PillarRows } from '@/components/ui/PillarRow'
import { StatusPill } from '@/components/ui/StatusPill'
import { EmptyState } from '@/components/ui/EmptyState'
import { useLogs } from '@/store/logs'
import { PILLARS } from '@/data/pillars'
import { today, uid, formatDate, cn } from '@/lib/utils'
import type {
  FiveScale,
  MatchMoment,
  MatchReport,
  MomentType,
  PillarId,
  Result,
  TenScale,
} from '@/types'

const COMP_OPTS = [
  { id: 'MLS Next', label: 'MLS Next' },
  { id: 'Friendly', label: 'Friendly' },
  { id: 'State Cup', label: 'State Cup' },
  { id: 'Tournament', label: 'Tournament' },
  { id: 'Other', label: 'Other' },
] as const

const RESULT_OPTS: readonly { id: Result; label: string }[] = [
  { id: 'W', label: 'Win' },
  { id: 'D', label: 'Draw' },
  { id: 'L', label: 'Loss' },
]

const MOMENT_TYPES: readonly { id: MomentType; label: string; color: string; tone: 'good' | 'bad' | 'warn' }[] = [
  { id: 'positive', label: 'Positive', color: '#4ade80', tone: 'good' },
  { id: 'error', label: 'Error', color: '#f87171', tone: 'bad' },
  { id: 'missed-chance', label: 'Missed', color: '#fbbf24', tone: 'warn' },
]

function defaultMoment(): MatchMoment {
  return { type: 'positive', note: '' }
}

function defaultPillars(): Record<PillarId, FiveScale> {
  return Object.fromEntries(PILLARS.map((p) => [p.id, 3])) as Record<PillarId, FiveScale>
}

export function MatchPage() {
  const matches = useLogs((s) => s.matches)
  const addMatch = useLogs((s) => s.addMatch)
  const [drafting, setDrafting] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    document.title = 'MLS Next Level — Match'
  }, [])

  if (drafting) {
    return (
      <DraftMatch
        onCancel={() => setDrafting(false)}
        onSave={(m) => {
          addMatch(m)
          setDrafting(false)
        }}
      />
    )
  }

  return (
    <div className="px-4 pb-28">
      <PageHeader
        title="Match Reports"
        subtitle="Performance log"
        trailing={
          <ActionButton onClick={() => setDrafting(true)} className="!py-2 !px-3 mt-2 flex items-center gap-1">
            <Plus size={14} /> New
          </ActionButton>
        }
      />

      {matches.length === 0 ? (
        <Card noAnimate>
          <EmptyState
            icon={Trophy}
            title="No matches logged yet."
            description="Log your first match to start the performance trend."
            ctaLabel="Log Match"
            onCta={() => setDrafting(true)}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {matches.map((m, i) => (
            <Card key={m.id} delay={i * 0.04}>
              <button
                type="button"
                onClick={() => setExpandedId(expandedId === m.id ? null : m.id)}
                className="w-full text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-ink-0">vs {m.opponent}</span>
                      <StatusPill tone={m.result === 'W' ? 'good' : m.result === 'L' ? 'bad' : 'warn'}>
                        {m.result}
                      </StatusPill>
                    </div>
                    <p className="text-[11px] text-ink-3">
                      {formatDate(m.date)} · {m.competition}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="num text-lg text-ink-0">{m.overallRating}</span>
                    <span className="text-[10px] text-ink-3 ml-0.5">/10</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mt-3">
                  {PILLARS.slice(0, 4).map((p) => {
                    const v = m.pillars?.[p.id] ?? 0
                    return (
                      <div
                        key={p.id}
                        className="flex flex-col items-center bg-surface-overlay rounded-md py-1.5"
                      >
                        <span className="text-[9px] uppercase tracking-wider text-ink-3 font-bold">
                          {p.label.split(' ')[0]}
                        </span>
                        <span
                          className="num text-sm"
                          style={{
                            color:
                              v >= 4 ? '#4ade80' : v >= 3 ? '#fbbf24' : v > 0 ? '#f87171' : '#475569',
                          }}
                        >
                          {v || '—'}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {m.moments.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {m.moments.map((mo, mi) => (
                      <StatusPill
                        key={mi}
                        tone={mo.type === 'positive' ? 'good' : mo.type === 'error' ? 'bad' : 'warn'}
                      >
                        {mo.type === 'positive' ? '✓' : mo.type === 'error' ? '✕' : '○'}{' '}
                        {mo.minute ? `${mo.minute}'` : ''}
                      </StatusPill>
                    ))}
                  </div>
                )}
              </button>

              <AnimatePresence>
                {expandedId === m.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-surface-overlay space-y-3">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <Stat label="Goals" value={m.goalsScored} />
                        <Stat label="Assists" value={m.goalsAssisted} />
                        <Stat label="Minutes" value={m.minutesPlayed} />
                      </div>
                      {m.moments.length > 0 && (
                        <div>
                          <p className="micro-label mb-2">Moments</p>
                          <div className="space-y-1.5">
                            {m.moments.map((mo, mi) => (
                              <div
                                key={mi}
                                className="flex items-start gap-2 text-xs text-ink-1 bg-surface-overlay rounded-md p-2 border-l-2"
                                style={{
                                  borderLeftColor:
                                    mo.type === 'positive'
                                      ? '#4ade80'
                                      : mo.type === 'error'
                                        ? '#f87171'
                                        : '#fbbf24',
                                }}
                              >
                                {mo.minute && (
                                  <span className="num text-ink-3">{mo.minute}'</span>
                                )}
                                <span className="flex-1">{mo.note || '(no note)'}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {m.notes && (
                        <div>
                          <p className="micro-label mb-1">Notes</p>
                          <p className="text-xs text-ink-1">{m.notes}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-surface-overlay rounded-lg p-2">
      <p className="micro-label">{label}</p>
      <p className="num text-lg text-ink-0">{value}</p>
    </div>
  )
}

function DraftMatch({ onCancel, onSave }: { onCancel: () => void; onSave: (m: MatchReport) => void }) {
  const [date, setDate] = useState(today())
  const [opponent, setOpponent] = useState('')
  const [competition, setCompetition] = useState('MLS Next')
  const [result, setResult] = useState<Result>('W')
  const [goalsScored, setGoalsScored] = useState(0)
  const [goalsAssisted, setGoalsAssisted] = useState(0)
  const [minutesPlayed, setMinutesPlayed] = useState(90)
  const [pillars, setPillars] = useState<Record<PillarId, FiveScale>>(defaultPillars())
  const [overallRating, setOverallRating] = useState<TenScale>(7)
  const [moments, setMoments] = useState<MatchMoment[]>([
    defaultMoment(),
    defaultMoment(),
    defaultMoment(),
  ])
  const [notes, setNotes] = useState('')

  function setMoment(i: number, patch: Partial<MatchMoment>) {
    setMoments((prev) => prev.map((m, idx) => (idx === i ? { ...m, ...patch } : m)))
  }

  function save() {
    if (!opponent.trim()) return
    onSave({
      id: uid(),
      date,
      opponent: opponent.trim(),
      competition,
      result,
      goalsScored,
      goalsAssisted,
      minutesPlayed,
      pillars,
      overallRating,
      moments: moments.filter((m) => m.note.trim() || m.minute !== undefined),
      notes,
    })
  }

  return (
    <div className="px-4 pb-28">
      <div className="pt-8 pb-4 flex items-center gap-3">
        <button
          onClick={onCancel}
          className="h-9 w-9 rounded-lg bg-surface-overlay flex items-center justify-center text-ink-1"
          aria-label="Back"
        >
          <ChevronLeft size={18} />
        </button>
        <div>
          <p className="micro-label">New report</p>
          <h1 className="text-xl font-bold text-ink-0">Match Draft</h1>
        </div>
      </div>

      <Card delay={0.05}>
        <SectionLabel>Match Info</SectionLabel>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-ink-1">Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-surface-overlay text-ink-1 rounded-lg px-3 py-1.5 text-sm border-none outline-none num"
            />
          </div>
          <input
            value={opponent}
            onChange={(e) => setOpponent(e.target.value)}
            placeholder="Opponent"
            className="w-full bg-surface-overlay rounded-lg px-3 py-2.5 text-sm text-ink-1 placeholder:text-ink-3 outline-none focus:ring-1 focus:ring-accent/50"
          />
          <div>
            <p className="micro-label mb-2">Competition</p>
            <PillRow scrollable options={COMP_OPTS} value={competition} onChange={setCompetition} />
          </div>
          <div>
            <p className="micro-label mb-2">Result</p>
            <PillRow options={RESULT_OPTS} value={result} onChange={setResult} />
          </div>
          <Stepper label="Goals scored" value={goalsScored} onChange={setGoalsScored} min={0} max={20} />
          <Stepper label="Goals assisted" value={goalsAssisted} onChange={setGoalsAssisted} min={0} max={20} />
          <Stepper
            label="Minutes played"
            value={minutesPlayed}
            onChange={setMinutesPlayed}
            min={0}
            max={120}
            step={5}
            suffix=" min"
          />
          <div>
            <p className="micro-label mb-2">Overall rating</p>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <motion.button
                  key={n}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setOverallRating(n as TenScale)}
                  className={cn(
                    'h-10 rounded-lg num text-sm transition-colors',
                    overallRating === n
                      ? 'bg-accent text-ink-6'
                      : 'bg-surface-overlay text-ink-2',
                  )}
                >
                  {n}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-4">
        <Card delay={0.1}>
          <SectionLabel>Pillar Performance</SectionLabel>
          <PillarRows
            values={pillars}
            onChange={(id, v) => setPillars((prev) => ({ ...prev, [id]: v }))}
          />
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.15}>
          <SectionLabel>3 Key Moments</SectionLabel>
          <div className="space-y-3">
            {moments.map((m, i) => {
              const meta = MOMENT_TYPES.find((mt) => mt.id === m.type)!
              return (
                <div
                  key={i}
                  className="bg-surface-overlay rounded-lg p-3 border-l-4 transition-colors"
                  style={{ borderLeftColor: meta.color }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="micro-label">Moment {i + 1}</span>
                    <PillRow
                      size="sm"
                      options={MOMENT_TYPES}
                      value={m.type}
                      onChange={(id) => setMoment(i, { type: id })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={m.minute ?? ''}
                      onChange={(e) =>
                        setMoment(i, {
                          minute: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      placeholder="min"
                      className="num w-16 bg-surface rounded-md px-2 py-2 text-xs text-ink-1 placeholder:text-ink-3 outline-none"
                    />
                    <input
                      value={m.note}
                      onChange={(e) => setMoment(i, { note: e.target.value })}
                      placeholder="What happened?"
                      className="flex-1 bg-surface rounded-md px-3 py-2 text-xs text-ink-1 placeholder:text-ink-3 outline-none"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.2}>
          <SectionLabel>Match Notes</SectionLabel>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Tactics, opponents, lessons…"
            className="w-full bg-surface-overlay rounded-lg p-3 text-sm text-ink-1 placeholder:text-ink-3 outline-none resize-none focus:ring-1 focus:ring-accent/50"
          />
        </Card>
      </div>

      <div className="mt-4 flex gap-2">
        <ActionButton variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </ActionButton>
        <ActionButton onClick={save} disabled={!opponent.trim()} className="flex-1">
          Save Report
        </ActionButton>
      </div>
    </div>
  )
}
