import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode
  delay?: number
  noAnimate?: boolean
  borderAccent?: boolean
}

export function Card({
  children,
  className,
  delay = 0,
  noAnimate = false,
  borderAccent = false,
  ...rest
}: CardProps) {
  const base =
    'bg-surface-raised border border-surface-overlay rounded-xl p-4'
  const accent = borderAccent ? 'border-l-4 border-l-accent' : ''

  if (noAnimate) {
    return (
      <div className={cn(base, accent, className)}>
        {children}
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, delay, ease: 'easeOut' }}
      className={cn(base, accent, className)}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
