import { motion } from 'framer-motion'
import type { FiveScale as FiveScaleType } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  value: FiveScaleType
  onChange: (v: FiveScaleType) => void
  className?: string
}

export function FiveScale({ value, onChange, className }: Props) {
  return (
    <div className={cn('grid grid-cols-5 gap-1.5', className)}>
      {[1, 2, 3, 4, 5].map((n) => {
        const selected = n === value
        return (
          <motion.button
            key={n}
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onChange(n as FiveScaleType)}
            className={cn(
              'h-10 rounded-lg num text-sm transition-colors',
              selected ? 'bg-accent text-ink-6' : 'bg-surface-overlay text-ink-3 hover:text-ink-1',
            )}
            aria-label={`${n}`}
            aria-pressed={selected}
          >
            {n}
          </motion.button>
        )
      })}
    </div>
  )
}
