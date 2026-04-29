import type { FiveScale as FiveScaleType, PillarId } from '@/types'
import { PILLARS } from '@/data/pillars'
import { FiveScale } from './FiveScale'
import { PillarBadge } from './PillarBadge'

interface Props {
  values: Record<PillarId, FiveScaleType>
  onChange: (id: PillarId, v: FiveScaleType) => void
  showEliteRef?: boolean
}

export function PillarRows({ values, onChange, showEliteRef = true }: Props) {
  return (
    <div className="space-y-4">
      {PILLARS.map((p) => (
        <div key={p.id}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <PillarBadge weight={p.weight} />
              <span className="text-sm font-bold text-ink-1">{p.label}</span>
            </div>
            <span className="num text-base text-ink-0">{values[p.id] ?? 3}</span>
          </div>
          <FiveScale value={values[p.id] ?? 3} onChange={(v) => onChange(p.id, v)} />
          {showEliteRef && (
            <p className="text-[11px] text-ink-3 italic mt-1.5">{p.eliteRef}</p>
          )}
        </div>
      ))}
    </div>
  )
}
