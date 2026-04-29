import { useEffect, useMemo, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACWRGauge } from '@/components/charts/ACWRGauge'
import { TrendLine } from '@/components/charts/TrendLine'
import { PillarRadar } from '@/components/charts/PillarRadar'
import { LoadHistory } from '@/components/charts/LoadHistory'
import { ReadinessHeatmap } from '@/components/charts/ReadinessHeatmap'
import { MatchTrend } from '@/components/charts/MatchTrend'
import { useLogs } from '@/store/logs'
import { useWellness } from '@/store/wellness'
import { useRollingAvg } from '@/hooks/useRollingAvg'
import { calcACWR, acwrZone, readinessBand } from '@/lib/readiness'
import { PILLARS, getPillar, PILLAR_COLORS } from '@/data/pillars'
import { cn } from '@/lib/utils'
import type { PillarId } from '@/types'
import { useNavigate } from 'react-router-dom'
import { subDays, parseISO } from 'date-fns'

export function AnalyticsPage() {
  const logs = useLogs((s) => s.logs)
  const matches = useLogs((s) => s.matches)
  const wellness = useWellness((s) => s.entries)
  const rolling = useRollingAvg()
  const navigate = useNavigate()

  const [visible, setVisible] = useState<Set<PillarId>>(
    () => new Set(PILLARS.slice(0, 4).map((p) => p.id)),
  )

  useEffect(() => {
    document.title = 'MLS Next Level — Analytics'
  }, [])

  const ratio = useMemo(() => calcACWR(logs), [logs])
  const zone = ratio !== null ? acwrZone(ratio) : null

  const monthCount = useMemo(() => {
    const cutoff = subDays(new Date(), 30)
    return logs.filter((l) => parseISO(l.date) >= cutoff).length
  }, [logs])

  const avgReadiness = useMemo(() => {
    const cutoff = subDays(new Date(), 30)
    const recent = Object.values(wellness).filter((w) => parseISO(w.date) >= cutoff)
    if (recent.length === 0) return 0
    return Math.round(recent.reduce((s, w) => s + w.readinessScore, 0) / recent.length)
  }, [wellness])

  const avgBand = readinessBand(avgReadiness)

  if (logs.length < 7) {
    return (
      <div className="px-4 pb-28">
        <PageHeader title="Analytics" subtitle="Long-term trends" />
        <Card noAnimate>
          <EmptyState
            icon={BarChart3}
            title={`Log ${7 - logs.length} more session${7 - logs.length === 1 ? '' : 's'} to unlock Analytics.`}
            description="Patterns appear after 7 sessions — load, pillar trends, ACWR, the works."
            ctaLabel="Log a Session"
            onCta={() => navigate('/log')}
          />
        </Card>
      </div>
    )
  }

  function togglePillar(id: PillarId) {
    setVisible((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="px-4 pb-28">
      <PageHeader title="Analytics" subtitle="Long-term trends" />

      <div className="grid grid-cols-2 gap-2">
        <MetricCard label="This month" value={monthCount} suffix="sessions" delay={0.05} />
        <MetricCard
          label="Avg readiness"
          value={avgReadiness}
          suffix="/100"
          color={avgBand.color}
          delay={0.1}
        />
        <MetricCard
          label="Best pillar"
          value={rolling.strongestPillar ? getPillar(rolling.strongestPillar).label.split(' ')[0]! : '—'}
          numeric={false}
          delay={0.15}
          color={'#4ade80'}
        />
        <MetricCard
          label="Weakest pillar"
          value={rolling.weakestPillar ? getPillar(rolling.weakestPillar).label.split(' ')[0]! : '—'}
          numeric={false}
          delay={0.2}
          color={'#fbbf24'}
        />
      </div>

      <div className="mt-4">
        <Card delay={0.25}>
          <SectionLabel>Acute:Chronic Workload Ratio</SectionLabel>
          <div className="flex flex-col items-center">
            <ACWRGauge ratio={ratio} size={180} />
            {zone && (
              <p className="text-xs text-ink-2 text-center mt-3 leading-relaxed">
                Your training load is in the{' '}
                <span style={{ color: zone.color, fontWeight: 700 }}>{zone.label}</span>.{' '}
                {zone.recommendation}
              </p>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.3}>
          <SectionLabel>Pillar Trend (last 14)</SectionLabel>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {PILLARS.map((p) => {
              const active = visible.has(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePillar(p.id)}
                  className={cn(
                    'rounded-full text-[10px] font-bold px-2 py-1 transition-colors flex items-center gap-1.5',
                    active ? 'bg-surface-overlay text-ink-1' : 'bg-surface text-ink-3',
                  )}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? PILLAR_COLORS[p.id] : '#475569' }}
                  />
                  {p.label.split(' ')[0]}
                </button>
              )
            })}
          </div>
          <TrendLine logs={logs} visible={visible} />
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.35}>
          <SectionLabel>Pillar Radar (14-session avg)</SectionLabel>
          <PillarRadar averages={rolling.averages} />
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.4}>
          <SectionLabel>Session Load (last 28)</SectionLabel>
          <LoadHistory logs={logs} />
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.45}>
          <SectionLabel>Readiness · last 60 days</SectionLabel>
          <ReadinessHeatmap entries={wellness} />
        </Card>
      </div>

      {matches.length >= 3 && (
        <div className="mt-4">
          <Card delay={0.5}>
            <SectionLabel>Match Rating Trend</SectionLabel>
            <MatchTrend matches={matches} />
          </Card>
        </div>
      )}
    </div>
  )
}

function MetricCard({
  label,
  value,
  suffix,
  numeric = true,
  color,
  delay,
}: {
  label: string
  value: number | string
  suffix?: string
  numeric?: boolean
  color?: string
  delay: number
}) {
  return (
    <Card delay={delay} className="!p-3">
      <p className="micro-label mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <span
          className={numeric ? 'num text-2xl' : 'text-xl font-bold'}
          style={{ color: color ?? '#ffffff' }}
        >
          {value}
        </span>
        {suffix && <span className="text-[10px] text-ink-3">{suffix}</span>}
      </div>
    </Card>
  )
}
