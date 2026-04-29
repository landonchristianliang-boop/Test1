import { useMemo } from 'react'
import { useLogs } from '@/store/logs'
import { PILLAR_IDS } from '@/data/pillars'
import type { PillarId } from '@/types'

export interface RollingAvgResult {
  averages: Record<PillarId, number>
  count: number
  weakestPillar: PillarId | null
  strongestPillar: PillarId | null
}

export function useRollingAvg(window = 14): RollingAvgResult {
  const logs = useLogs((s) => s.logs)

  return useMemo(() => {
    const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, window)
    const averages = {} as Record<PillarId, number>

    for (const pid of PILLAR_IDS) {
      if (sorted.length === 0) {
        averages[pid] = 0
        continue
      }
      const sum = sorted.reduce((s, l) => s + (l.pillars?.[pid] ?? 0), 0)
      averages[pid] = sum / sorted.length
    }

    let weakestPillar: PillarId | null = null
    let strongestPillar: PillarId | null = null
    if (sorted.length > 0) {
      let lo = Infinity
      let hi = -Infinity
      for (const pid of PILLAR_IDS) {
        if (averages[pid] < lo) {
          lo = averages[pid]
          weakestPillar = pid
        }
        if (averages[pid] > hi) {
          hi = averages[pid]
          strongestPillar = pid
        }
      }
    }

    return {
      averages,
      count: sorted.length,
      weakestPillar,
      strongestPillar,
    }
  }, [logs, window])
}
