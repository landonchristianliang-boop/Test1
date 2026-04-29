import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PILLAR_COLORS, PILLARS } from '@/data/pillars'
import type { PillarId, SessionLog } from '@/types'
import { formatDate } from '@/lib/utils'

interface Props {
  logs: SessionLog[]
  visible: Set<PillarId>
  height?: number
}

export function TrendLine({ logs, visible, height = 240 }: Props) {
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-14)
  const data = sorted.map((l) => {
    const point: Record<string, string | number> = { date: formatDate(l.date) }
    for (const p of PILLARS) {
      point[p.id] = l.pillars?.[p.id] ?? 0
    }
    return point
  })

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#1e1e2e" strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
          <YAxis domain={[0, 5]} stroke="#475569" tick={{ fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#16161f',
              border: '1px solid #1e1e2e',
              borderRadius: 8,
              fontSize: 11,
            }}
            labelStyle={{ color: '#94a3b8' }}
          />
          {PILLARS.filter((p) => visible.has(p.id)).map((p) => (
            <Line
              key={p.id}
              type="monotone"
              dataKey={p.id}
              name={p.label}
              stroke={PILLAR_COLORS[p.id]}
              strokeWidth={2}
              dot={{ r: 3, fill: PILLAR_COLORS[p.id] }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
