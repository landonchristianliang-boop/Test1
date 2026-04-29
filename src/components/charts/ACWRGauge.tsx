import { motion } from 'framer-motion'
import { acwrZone } from '@/lib/readiness'

interface Props {
  ratio: number | null
  size?: number
}

const ZONES = [
  { from: 0, to: 0.8, color: '#60a5fa' },
  { from: 0.8, to: 1.3, color: '#4ade80' },
  { from: 1.3, to: 1.5, color: '#fbbf24' },
  { from: 1.5, to: 2.0, color: '#f87171' },
] as const

const MAX = 2.0

export function ACWRGauge({ ratio, size = 140 }: Props) {
  const r = (size - 16) / 2
  const cx = size / 2
  const cy = size / 2

  // semicircle from -180° (left) to 0° (right), 180° span
  const startAngle = -180
  const totalAngle = 180

  function arc(fromVal: number, toVal: number) {
    const a1 = startAngle + (fromVal / MAX) * totalAngle
    const a2 = startAngle + (toVal / MAX) * totalAngle
    const rad1 = (a1 * Math.PI) / 180
    const rad2 = (a2 * Math.PI) / 180
    const x1 = cx + r * Math.cos(rad1)
    const y1 = cy + r * Math.sin(rad1)
    const x2 = cx + r * Math.cos(rad2)
    const y2 = cy + r * Math.sin(rad2)
    const large = a2 - a1 > 180 ? 1 : 0
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
  }

  const pointerVal = ratio === null ? null : Math.max(0, Math.min(MAX, ratio))
  const pointerAngle = pointerVal !== null ? startAngle + (pointerVal / MAX) * totalAngle : null
  const pointerRad = pointerAngle !== null ? (pointerAngle * Math.PI) / 180 : null
  const px = pointerRad !== null ? cx + r * Math.cos(pointerRad) : 0
  const py = pointerRad !== null ? cy + r * Math.sin(pointerRad) : 0

  const zone = ratio === null ? null : acwrZone(ratio)

  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <svg width={size} height={size / 2 + 12}>
        {ZONES.map((z) => (
          <path
            key={z.from}
            d={arc(z.from, z.to)}
            stroke={z.color}
            strokeWidth={10}
            fill="none"
            strokeLinecap="butt"
          />
        ))}
        {pointerRad !== null && (
          <motion.line
            initial={{ x2: cx, y2: cy }}
            animate={{ x2: px, y2: py }}
            x1={cx}
            y1={cy}
            stroke="#ffffff"
            strokeWidth={2}
            strokeLinecap="round"
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        )}
        <circle cx={cx} cy={cy} r={4} fill="#ffffff" />
      </svg>
      <div className="text-center -mt-2">
        <div className="num text-2xl text-ink-0">{ratio === null ? '—' : ratio.toFixed(2)}</div>
        <div className="text-[10px] tracking-widest uppercase font-bold" style={{ color: zone?.color ?? '#475569' }}>
          {zone?.label ?? 'INSUFFICIENT DATA'}
        </div>
      </div>
    </div>
  )
}
