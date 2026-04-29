import { cn } from '@/lib/utils'

interface Props {
  weight: 'core' | 'support'
  className?: string
}

export function PillarBadge({ weight, className }: Props) {
  const isCore = weight === 'core'
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-widest',
        isCore ? 'bg-accent text-ink-6' : 'bg-surface-overlay text-ink-2',
        className,
      )}
    >
      {isCore ? 'CORE' : 'SUP'}
    </span>
  )
}
