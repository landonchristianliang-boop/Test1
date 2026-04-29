import { useState } from 'react'
import { format, subDays, parseISO } from 'date-fns'
import type { WellnessEntry } from '@/types'
import { readinessBand } from '@/lib/readiness'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  entries: Record<string, WellnessEntry>
  days?: number
}

export function ReadinessHeatmap({ entries, days = 60 }: Props) {
  const [active, setActive] = useState<string | null>(null)
  const today = new Date()
  const cells: { date: string; entry: WellnessEntry | null }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(today, i)
    const key = format(d, 'yyyy-MM-dd')
    cells.push({ date: key, entry: entries[key] ?? null })
  }

  return (
    <div className="relative">
      <div className="grid grid-cols-10 gap-1.5">
        {cells.map(({ date, entry }) => {
          const color = entry ? readinessBand(entry.readinessScore).color : '#1e1e2e'
          return (
            <button
              key={date}
              type="button"
              onClick={() => setActive(active === date ? null : date)}
              className="aspect-square rounded-md transition-transform active:scale-95"
              style={{
                backgroundColor: color,
                opacity: entry ? 1 : 0.5,
                outline: active === date ? '2px solid #ffffff' : 'none',
                outlineOffset: 2,
              }}
              aria-label={`${date} ${entry ? `readiness ${entry.readinessScore}` : 'no data'}`}
            />
          )
        })}
      </div>
      <AnimatePresence>
        {active && (() => {
          const e = entries[active]
          return (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="mt-3 bg-surface-overlay rounded-lg p-3 text-xs"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-ink-1 font-bold">
                  {format(parseISO(active), 'EEE, MMM d')}
                </span>
                {e ? (
                  <span className="num text-ink-0">{e.readinessScore}</span>
                ) : (
                  <span className="text-ink-3">No log</span>
                )}
              </div>
              {e && (
                <div className="grid grid-cols-5 gap-2 text-center">
                  {(
                    [
                      ['Sleep', e.sleep],
                      ['Sore', 6 - e.soreness],
                      ['Mood', e.mood],
                      ['Energy', e.energy],
                      ['Stress', 6 - e.stress],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k}>
                      <div className="micro-label">{k}</div>
                      <div className="num text-ink-1 text-sm">{v}</div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )
        })()}
      </AnimatePresence>
    </div>
  )
}
