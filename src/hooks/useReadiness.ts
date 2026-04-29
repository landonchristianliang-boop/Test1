import { useMemo } from 'react'
import { useTodaysWellness, useWellness } from '@/store/wellness'
import { useLogs } from '@/store/logs'
import { calcACWR, readinessBand, type ReadinessBand } from '@/lib/readiness'
import { today } from '@/lib/utils'

export interface ReadinessSnapshot {
  score: number
  band: ReadinessBand
  trend: 'up' | 'down' | 'flat'
  trendDelta: number
  acwr: number | null
}

export function useReadiness(): ReadinessSnapshot {
  const todays = useTodaysWellness()
  const entries = useWellness((s) => s.entries)
  const logs = useLogs((s) => s.logs)

  return useMemo(() => {
    const score = todays.readinessScore
    const band = readinessBand(score)

    const dates = Object.keys(entries).filter((d) => d < today()).sort().reverse()
    const yesterday = dates[0] ? entries[dates[0]] : null
    const prevScore = yesterday ? yesterday.readinessScore : score
    const trendDelta = score - prevScore
    const trend: 'up' | 'down' | 'flat' = trendDelta > 1 ? 'up' : trendDelta < -1 ? 'down' : 'flat'

    return {
      score,
      band,
      trend,
      trendDelta,
      acwr: calcACWR(logs),
    }
  }, [todays, entries, logs])
}
