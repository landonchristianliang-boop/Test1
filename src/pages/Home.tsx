import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, Flame, Sparkles, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { FiveScale } from '@/components/ui/FiveScale'
import { ReadinessRing } from '@/components/ui/ReadinessRing'
import { ACWRGauge } from '@/components/charts/ACWRGauge'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusPill } from '@/components/ui/StatusPill'
import { PillRow } from '@/components/ui/PillRow'
import { useTodaysWellness, useWellness } from '@/store/wellness'
import { useDiagnostic, isStepZeroComplete } from '@/store/diagnostic'
import { useReadiness } from '@/hooks/useReadiness'
import { useSession } from '@/store/session'
import { useLogs } from '@/store/logs'
import { INTENSITY_COLOR, todaysSession, WEEKLY_TEMPLATE } from '@/data/schedule'
import { PHILOSOPHY_QUOTES } from '@/data/quotes'
import type { FiveScale as FiveScaleType } from '@/types'

const MD_OPTIONS = WEEKLY_TEMPLATE.map((d, i) => ({ id: String(i), label: d.key }))

export function HomePage() {
  const profile = useDiagnostic((s) => s.profile)
  const stepZeroDone = isStepZeroComplete(profile)
  const wellness = useTodaysWellness()
  const setField = useWellness((s) => s.setField)
  const matchDayOffset = useSession((s) => s.matchDayOffset)
  const setMatchDayOffset = useSession((s) => s.setMatchDayOffset)
  const readiness = useReadiness()
  const logs = useLogs((s) => s.logs)
  const matches = useLogs((s) => s.matches)
  const wellnessEntries = useWellness((s) => s.entries)

  const session = useMemo(() => todaysSession(matchDayOffset), [matchDayOffset])

  // Readiness streak — consecutive days >= 70 ending today/yesterday
  const streak = useMemo(() => {
    const dates = Object.keys(wellnessEntries).sort().reverse()
    let count = 0
    for (const d of dates) {
      if ((wellnessEntries[d]?.readinessScore ?? 0) >= 70) count++
      else break
    }
    return count
  }, [wellnessEntries])

  const lastMatch = matches[0]

  const [quoteIdx] = useState(() => Math.floor(Math.random() * PHILOSOPHY_QUOTES.length))

  useEffect(() => {
    document.title = 'MLS Next Level — Home'
  }, [])

  return (
    <div className="px-4 pb-28">
      <PageHeader
        title="Today"
        trailing={
          <Link
            to="/log"
            className="text-xs font-bold text-accent flex items-center gap-1 mt-3"
          >
            Log session <ArrowRight size={14} />
          </Link>
        }
      />

      <AnimatePresence>
        {!stepZeroDone && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-4"
          >
            <Card borderAccent>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="micro-label mb-1">Step Zero</p>
                  <p className="text-sm text-ink-1 font-bold">Highlight reel + scout pipeline incomplete.</p>
                  <p className="text-xs text-ink-2 mt-0.5">
                    The work is invisible without the reel. Finish the four steps in Diagnostic.
                  </p>
                </div>
                <Link
                  to="/diagnostic"
                  className="bg-accent text-ink-6 text-xs font-bold rounded-lg px-3 py-2 whitespace-nowrap"
                >
                  Diagnostic →
                </Link>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Readiness Hero */}
      <Card delay={0.05}>
        <SectionLabel>Readiness</SectionLabel>
        <div className="grid grid-cols-2 gap-4 items-center">
          <div className="flex justify-center">
            <ReadinessRing
              score={readiness.score}
              color={readiness.band.color}
              label={readiness.band.label}
            />
          </div>
          <div className="space-y-3">
            <p className="text-sm text-ink-1 leading-relaxed">{readiness.band.training}</p>
            <div className="flex items-center gap-2 text-xs">
              <span className="micro-label">vs yesterday</span>
              {readiness.trend === 'up' && (
                <StatusPill tone="good">
                  <ArrowUp size={10} className="inline mr-1 -mt-0.5" />+{readiness.trendDelta}
                </StatusPill>
              )}
              {readiness.trend === 'down' && (
                <StatusPill tone="bad">
                  <ArrowDown size={10} className="inline mr-1 -mt-0.5" />
                  {readiness.trendDelta}
                </StatusPill>
              )}
              {readiness.trend === 'flat' && <StatusPill tone="neutral">FLAT</StatusPill>}
            </div>
            {readiness.acwr !== null && (
              <div className="flex justify-center">
                <ACWRGauge ratio={readiness.acwr} size={120} />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Today's Session */}
      <div className="mt-4">
        <Card delay={0.1}>
          <SectionLabel
            trailing={
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
                style={{ backgroundColor: `${INTENSITY_COLOR[session.intensity]}20`, color: INTENSITY_COLOR[session.intensity] }}
              >
                {session.type}
              </span>
            }
          >
            Today's Session
          </SectionLabel>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="num text-accent text-lg">{session.key}</span>
            <h2 className="text-base font-bold text-ink-0">{session.label}</h2>
          </div>
          <p className="text-sm text-ink-2 mb-3">{session.focus}</p>

          <p className="micro-label mb-2">CF Priorities</p>
          <ol className="space-y-1.5">
            {session.cfPriorities.slice(0, 4).map((cue, i) => (
              <li key={i} className="flex gap-2 text-sm text-ink-1">
                <span className="num text-accent w-4">{i + 1}.</span>
                <span>{cue}</span>
              </li>
            ))}
          </ol>

          <div className="mt-4">
            <p className="micro-label mb-2">Match Day Phase</p>
            <PillRow
              size="sm"
              scrollable
              options={MD_OPTIONS}
              value={String(matchDayOffset)}
              onChange={(id) => setMatchDayOffset(Number(id))}
            />
          </div>
        </Card>
      </div>

      {/* Wellness Check-In */}
      <div className="mt-4">
        <Card delay={0.15}>
          <SectionLabel>Wellness Check-In</SectionLabel>
          <div className="space-y-4">
            <WellnessRow
              label="Sleep"
              value={wellness.sleep}
              onChange={(v) => setField(wellness.date, 'sleep', v)}
            />
            <WellnessRow
              label="Soreness"
              hint="(1=best)"
              value={wellness.soreness}
              onChange={(v) => setField(wellness.date, 'soreness', v)}
            />
            <WellnessRow
              label="Mood"
              value={wellness.mood}
              onChange={(v) => setField(wellness.date, 'mood', v)}
            />
            <WellnessRow
              label="Energy"
              value={wellness.energy}
              onChange={(v) => setField(wellness.date, 'energy', v)}
            />
            <WellnessRow
              label="Stress"
              hint="(1=best)"
              value={wellness.stress}
              onChange={(v) => setField(wellness.date, 'stress', v)}
            />
          </div>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Card delay={0.2} noAnimate className="!p-3">
          <p className="micro-label mb-1">Sessions</p>
          <div className="flex items-baseline gap-1">
            <span className="num text-2xl text-ink-0">{logs.length}</span>
            <ClipboardLineIcon />
          </div>
        </Card>
        <Card delay={0.25} noAnimate className="!p-3">
          <p className="micro-label mb-1">Streak</p>
          <div className="flex items-baseline gap-1">
            <span className="num text-2xl text-accent">{streak}</span>
            <Flame size={14} className="text-accent" />
          </div>
          <p className="text-[10px] text-ink-3 mt-0.5">days ≥70</p>
        </Card>
        <Card delay={0.3} noAnimate className="!p-3">
          <p className="micro-label mb-1">Last match</p>
          <div className="flex items-baseline gap-1">
            <span className="num text-2xl text-ink-0">
              {lastMatch ? lastMatch.overallRating : '—'}
            </span>
            <span className="text-[10px] text-ink-3">/10</span>
          </div>
        </Card>
      </div>

      {/* Philosophy */}
      <div className="mt-4 bg-surface text-ink-2 italic text-sm rounded-xl p-4 border border-surface-overlay">
        <Sparkles size={14} className="text-accent inline mr-2 -mt-0.5" />
        “{PHILOSOPHY_QUOTES[quoteIdx]}”
      </div>
    </div>
  )
}

function WellnessRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string
  hint?: string
  value: FiveScaleType
  onChange: (v: FiveScaleType) => void
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-ink-1">{label}</span>
          {hint && <span className="text-[10px] text-ink-3">{hint}</span>}
        </div>
        <span className="num text-base text-ink-0">{value}</span>
      </div>
      <FiveScale value={value} onChange={onChange} />
    </div>
  )
}

function ClipboardLineIcon() {
  return <TrendingUp size={14} className="text-ink-3" />
}
