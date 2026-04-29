import { cn } from '@/lib/utils'

type Tone = 'good' | 'warn' | 'bad' | 'info' | 'accent' | 'neutral'

interface Props {
  tone?: Tone
  children: React.ReactNode
  className?: string
}

const TONE_CLASSES: Record<Tone, string> = {
  good: 'bg-signal-good/15 text-signal-good',
  warn: 'bg-signal-warn/15 text-signal-warn',
  bad: 'bg-signal-bad/15 text-signal-bad',
  info: 'bg-signal-info/15 text-signal-info',
  accent: 'bg-accent/15 text-accent',
  neutral: 'bg-surface-overlay text-ink-2',
}

export function StatusPill({ tone = 'neutral', children, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
