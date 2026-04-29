import { cn } from '@/lib/utils'

interface Props {
  children: React.ReactNode
  className?: string
  trailing?: React.ReactNode
}

export function SectionLabel({ children, className, trailing }: Props) {
  return (
    <div className={cn('flex items-center justify-between mb-3', className)}>
      <span className="text-[10px] font-bold tracking-widest uppercase text-ink-3">
        {children}
      </span>
      {trailing}
    </div>
  )
}
