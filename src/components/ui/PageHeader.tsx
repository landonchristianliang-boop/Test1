import { format } from 'date-fns'

interface Props {
  title: string
  subtitle?: string
  trailing?: React.ReactNode
}

export function PageHeader({ title, subtitle, trailing }: Props) {
  const dateLine = format(new Date(), "EEEE · MMM d, yyyy")
  return (
    <header className="pt-8 pb-4 flex items-start justify-between gap-3">
      <div>
        <p className="micro-label mb-1">{subtitle ?? dateLine}</p>
        <h1 className="text-2xl font-bold text-ink-0 tracking-tight">{title}</h1>
      </div>
      {trailing}
    </header>
  )
}
