import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface PillOption<T extends string> {
  id: T
  label: string
}

interface Props<T extends string> {
  options: readonly PillOption<T>[]
  value: T | null
  onChange: (id: T) => void
  size?: 'sm' | 'md'
  scrollable?: boolean
  className?: string
}

export function PillRow<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  scrollable = false,
  className,
}: Props<T>) {
  const containerClass = scrollable
    ? 'flex gap-2 overflow-x-auto'
    : 'flex flex-wrap gap-2'
  return (
    <div className={cn(containerClass, className)}>
      {options.map((opt) => {
        const selected = opt.id === value
        return (
          <motion.button
            key={opt.id}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onChange(opt.id)}
            className={cn(
              'rounded-full font-bold whitespace-nowrap transition-colors',
              size === 'sm' ? 'px-3 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
              selected
                ? 'bg-accent text-ink-6'
                : 'bg-surface-overlay text-ink-2 hover:text-ink-1',
            )}
            aria-pressed={selected}
          >
            {opt.label}
          </motion.button>
        )
      })}
    </div>
  )
}
