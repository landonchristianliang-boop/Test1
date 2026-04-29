import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Check, Save } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ActionButton } from '@/components/ui/ActionButton'
import { Stepper } from '@/components/ui/Stepper'
import { PageHeader } from '@/components/ui/PageHeader'
import { PillRow } from '@/components/ui/PillRow'
import { RPEGrid, rpeLabel, rpeZoneColor } from '@/components/ui/RPEGrid'
import { PillarRows } from '@/components/ui/PillarRow'
import { StatusPill } from '@/components/ui/StatusPill'
import { useLogs } from '@/store/logs'
import { useSession } from '@/store/session'
import { todaysSession } from '@/data/schedule'
import { PILLARS } from '@/data/pillars'
import { today, uid, formatDate, cn } from '@/lib/utils'
import type {
  BlockId,
  FiveScale,
  PillarId,
  SessionLog,
  SessionType,
  TenScale,
} from '@/types'

const SESSION_TYPES: readonly { id: SessionType; label: string }[] = [
  { id: 'field', label: 'Field' },
  { id: 'gym', label: 'Gym' },
  { id: 'recovery', label: 'Recovery' },
  { id: 'match', label: 'Match' },
] as const

const BLOCK_KEYS: readonly BlockId[] = ['block1', 'block2', 'block3', 'block4', 'block5', 'block6']

function defaultPillars(): Record<PillarId, FiveScale> {
  return Object.fromEntries(PILLARS.map((p) => [p.id, 3])) as Record<PillarId, FiveScale>
}

function defaultBlocks(): Record<BlockId, boolean> {
  return Object.fromEntries(BLOCK_KEYS.map((k) => [k, false])) as Record<BlockId, boolean>
}

export function LogPage() {
  const matchDayOffset = useSession((s) => s.matchDayOffset)
  const session = useMemo(() => todaysSession(matchDayOffset), [matchDayOffset])

  const [date, setDate] = useState(today())
  const [sessionType, setSessionType] = useState<SessionType>(session.type)
  const [duration, setDuration] = useState(60)
  const [rpe, setRpe] = useState<TenScale | null>(null)
  const [blocks, setBlocks] = useState<Record<BlockId, boolean>>(defaultBlocks)
  const [pillars, setPillars] = useState<Record<PillarId, FiveScale>>(defaultPillars)
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)

  const addLog = useLogs((s) => s.addLog)
  const recent = useLogs((s) => s.logs.slice(0, 6))

  const blockLabels = session.cfPriorities.slice(0, 6)
  const completedCount = Object.values(blocks).filter(Boolean).length
  const sessionLoad = (rpe ?? 0) * duration

  useEffect(() => {
    document.title = 'MLS Next Level — Log'
  }, [])

  function setBlock(k: BlockId, v: boolean) {
    setBlocks((prev) => ({ ...prev, [k]: v }))
  }

  function setPillar(id: PillarId, v: FiveScale) {
    setPillars((prev) => ({ ...prev, [id]: v }))
  }

  function save() {
    if (!rpe) return
    const log: SessionLog = {
      id: uid(),
      date,
      sessionType,
      rpe,
      durationMinutes: duration,
      blocks,
      pillars,
      notes,
      completedBlocks: completedCount,
      sessionLoad,
    }
    addLog(log)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
    // reset for next entry
    setRpe(null)
    setBlocks(defaultBlocks())
    setPillars(defaultPillars())
    setNotes('')
  }

  return (
    <div className="px-4 pb-28">
      <PageHeader title="Log Session" subtitle="Post-session entry" />

      <Card delay={0.05}>
        <SectionLabel>Session Context</SectionLabel>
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
          <div>
            <p className="micro-label mb-2">Type</p>
            <PillRow
              options={SESSION_TYPES}
              value={sessionType}
              onChange={setSessionType}
            />
          </div>
          <Stepper
            label="Duration"
            value={duration}
            onChange={setDuration}
            min={15}
            max={150}
            step={5}
            suffix=" min"
          />
        </div>
      </Card>

      <div className="mt-4">
        <Card delay={0.1}>
          <SectionLabel
            trailing={
              <span className="text-xs text-ink-2 num">
                {completedCount}/6
              </span>
            }
          >
            Training Blocks
          </SectionLabel>
          <div className="grid grid-cols-2 gap-2">
            {BLOCK_KEYS.map((k, i) => {
              const checked = blocks[k]
              const label = blockLabels[i] ?? `Block ${i + 1}`
              return (
                <motion.button
                  key={k}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setBlock(k, !checked)}
                  className={cn(
                    'rounded-lg p-3 text-left text-xs font-bold transition-colors flex items-start gap-2 min-h-[60px]',
                    checked
                      ? 'bg-accent/15 text-accent border border-accent/40'
                      : 'bg-surface-overlay text-ink-2 border border-transparent',
                  )}
                >
                  <div
                    className={cn(
                      'h-4 w-4 rounded-md flex items-center justify-center shrink-0 mt-0.5',
                      checked ? 'bg-accent text-ink-6' : 'border border-ink-3',
                    )}
                  >
                    {checked && <Check size={10} strokeWidth={3} />}
                  </div>
                  <span className="leading-tight">{label}</span>
                </motion.button>
              )
            })}
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-surface-overlay overflow-hidden">
            <motion.div
              animate={{ width: `${(completedCount / 6) * 100}%` }}
              className="h-full bg-accent"
            />
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.15}>
          <SectionLabel
            trailing={
              rpe !== null && (
                <span
                  className="text-[10px] font-bold tracking-widest uppercase"
                  style={{ color: rpeZoneColor(rpe).text }}
                >
                  {rpeLabel(rpe)}
                </span>
              )
            }
          >
            Session RPE
          </SectionLabel>
          <RPEGrid value={rpe} onChange={setRpe} />
          <div className="flex items-center justify-between mt-3 text-xs text-ink-2">
            <span>Session load</span>
            <span className="num text-base text-ink-0">
              {rpe ? sessionLoad : '—'}
              <span className="text-[10px] text-ink-3 ml-1">RPE × min</span>
            </span>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.2}>
          <SectionLabel>6-Pillar Audit</SectionLabel>
          <PillarRows values={pillars} onChange={setPillar} />
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.25}>
          <SectionLabel>Session Notes</SectionLabel>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="What clicked? What needs work? Any physical flags?"
            className="w-full bg-surface-overlay rounded-lg p-3 text-sm text-ink-1 placeholder:text-ink-3 outline-none resize-none focus:ring-1 focus:ring-accent/50"
          />
        </Card>
      </div>

      <div className="mt-4">
        <ActionButton
          fullWidth
          disabled={!rpe}
          onClick={save}
          className="flex items-center justify-center gap-2"
        >
          <Save size={16} />
          {saved ? 'Logged ✓' : 'Log Session'}
        </ActionButton>
        {!rpe && (
          <p className="text-[11px] text-ink-3 text-center mt-2">Set RPE to enable</p>
        )}
      </div>

      {recent.length > 0 && (
        <div className="mt-8">
          <SectionLabel>Recent Sessions</SectionLabel>
          <div className="space-y-2">
            {recent.map((l) => (
              <RecentSessionCard key={l.id} log={l} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function RecentSessionCard({ log }: { log: SessionLog }) {
  const zone = rpeZoneColor(log.rpe)
  return (
    <Card noAnimate className="!p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="num text-sm text-ink-1">{formatDate(log.date)}</span>
          <StatusPill tone="neutral">{log.sessionType}</StatusPill>
        </div>
        <span
          className="num text-xs font-bold rounded-full px-2 py-0.5"
          style={{ backgroundColor: `${zone.text}25`, color: zone.text }}
        >
          RPE {log.rpe}
        </span>
      </div>
      <div className="flex items-center justify-between mt-2 text-xs text-ink-3">
        <span>
          {log.completedBlocks}/6 blocks · {log.durationMinutes}min · load {log.sessionLoad}
        </span>
        <div className="flex gap-1">
          {PILLARS.map((p) => {
            const v = log.pillars?.[p.id] ?? 0
            return (
              <span
                key={p.id}
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    v >= 4 ? '#4ade80' : v >= 3 ? '#fbbf24' : v > 0 ? '#f87171' : '#1e1e2e',
                }}
                title={`${p.label}: ${v}`}
              />
            )
          })}
        </div>
      </div>
    </Card>
  )
}
