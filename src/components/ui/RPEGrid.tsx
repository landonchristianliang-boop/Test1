import { motion } from 'framer-motion'
import type { TenScale } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  value: TenScale | null
  onChange: (v: TenScale) => void
}

export function rpeZoneColor(rpe: number): { bg: string; text: string; label: string } {
  if (rpe <= 3) return { bg: 'bg-signal-good text-ink-6', text: '#4ade80', label: 'Easy' }
  if (rpe <= 5) return { bg: 'bg-accent text-ink-6', text: '#d4ff00', label: 'Moderate' }
  if (rpe <= 7) return { bg: 'bg-signal-warn text-ink-6', text: '#fbbf24', label: 'Hard' }
  if (rpe <= 9) return { bg: 'bg-orange-400 text-ink-6', text: '#fb923c', label: 'Hard+' }
  return { bg: 'bg-signal-bad text-ink-6', text: '#f87171', label: 'Max' }
}

export function rpeLabel(rpe: number): string {
  return rpeZoneColor(rpe).label
}

export function RPEGrid({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
        const selected = n === value
        const zone = rpeZoneColor(n)
        return (
          <motion.button
            key={n}
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onChange(n as TenScale)}
            className={cn(
              'h-12 rounded-lg num text-base transition-colors',
              selected
                ? zone.bg
                : 'bg-surface-overlay text-ink-2 hover:text-ink-1',
            )}
            aria-label={`RPE ${n}`}
            aria-pressed={selected}
          >
            {n}
          </motion.button>
        )
      })}
    </div>
  )
}
