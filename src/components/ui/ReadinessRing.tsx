import { motion } from 'framer-motion'

interface Props {
  score: number
  color: string
  size?: number
  stroke?: number
  label?: string
}

export function ReadinessRing({ score, color, size = 128, stroke = 10, label }: Props) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, score)) / 100

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#1e1e2e"
          strokeWidth={stroke}
          fill="none"
        />
        <motion.circle
          key={score}
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-3xl text-ink-0">{score}</span>
        {label && (
          <span className="text-[10px] font-bold tracking-widest uppercase mt-1" style={{ color }}>
            {label}
          </span>
        )}
      </div>
    </div>
  )
}
