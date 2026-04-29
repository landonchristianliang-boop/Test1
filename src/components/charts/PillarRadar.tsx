import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import { PILLARS } from '@/data/pillars'
import type { PillarId } from '@/types'

interface Props {
  averages: Record<PillarId, number>
  height?: number
}

export function PillarRadar({ averages, height = 260 }: Props) {
  const data = PILLARS.map((p) => ({
    pillar: p.label.split(' ')[0]!,
    value: Number((averages[p.id] ?? 0).toFixed(2)),
  }))

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#1e1e2e" />
          <PolarAngleAxis
            dataKey="pillar"
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 5]}
            stroke="#475569"
            tick={{ fill: '#475569', fontSize: 9 }}
          />
          <Radar
            name="Pillar"
            dataKey="value"
            stroke="#ffffff"
            fill="#d4ff00"
            fillOpacity={0.4}
            strokeWidth={1.5}
            isAnimationActive={false}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
