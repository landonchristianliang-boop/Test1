import { Minus, Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn, clamp } from '@/lib/utils'

interface Props {
  label?: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  className?: string
}

export function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  suffix,
  className,
}: Props) {
  const dec = () => onChange(clamp(value - step, min, max))
  const inc = () => onChange(clamp(value + step, min, max))
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      {label && <span className="text-sm text-ink-1">{label}</span>}
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={dec}
          className="h-9 w-9 rounded-lg bg-surface-overlay text-ink-1 flex items-center justify-center hover:bg-surface-raised disabled:opacity-40"
          disabled={value <= min}
        >
          <Minus size={16} />
        </motion.button>
        <span className="num text-base text-ink-0 min-w-[3rem] text-center">
          {value}
          {suffix && <span className="text-ink-3 ml-0.5">{suffix}</span>}
        </span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={inc}
          className="h-9 w-9 rounded-lg bg-surface-overlay text-ink-1 flex items-center justify-center hover:bg-surface-raised disabled:opacity-40"
          disabled={value >= max}
        >
          <Plus size={16} />
        </motion.button>
      </div>
    </div>
  )
}
