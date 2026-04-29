import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface Props extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  fullWidth?: boolean
  children: React.ReactNode
}

const VARIANT: Record<Variant, string> = {
  primary: 'bg-accent text-ink-6 hover:brightness-110 disabled:bg-surface-overlay disabled:text-ink-3',
  secondary: 'bg-surface-overlay text-ink-1 hover:bg-surface-raised',
  ghost: 'bg-transparent text-ink-2 hover:text-ink-0',
  danger: 'bg-signal-bad/20 text-signal-bad hover:bg-signal-bad/30',
}

export function ActionButton({
  variant = 'primary',
  fullWidth,
  className,
  children,
  disabled,
  ...rest
}: Props) {
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      disabled={disabled}
      className={cn(
        'rounded-lg px-4 py-3 text-sm font-bold transition-colors disabled:cursor-not-allowed',
        fullWidth && 'w-full',
        VARIANT[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  )
}
