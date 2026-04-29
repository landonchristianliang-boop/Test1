import type { LucideIcon } from 'lucide-react'
import { ActionButton } from './ActionButton'

interface Props {
  icon: LucideIcon
  title: string
  description: string
  ctaLabel?: string
  onCta?: () => void
}

export function EmptyState({ icon: Icon, title, description, ctaLabel, onCta }: Props) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-6">
      <div className="h-14 w-14 rounded-full bg-surface-overlay flex items-center justify-center text-accent mb-4">
        <Icon size={24} />
      </div>
      <h3 className="text-base font-bold text-ink-0 mb-1">{title}</h3>
      <p className="text-sm text-ink-2 max-w-xs mb-5">{description}</p>
      {ctaLabel && onCta && (
        <ActionButton onClick={onCta}>{ctaLabel}</ActionButton>
      )}
    </div>
  )
}
