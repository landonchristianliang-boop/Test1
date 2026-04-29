import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { SessionLog } from '@/types'
import { formatDate } from '@/lib/utils'
import { rpeZoneColor } from '@/components/ui/RPEGrid'

interface Props {
  logs: SessionLog[]
  height?: number
}

export function LoadHistory({ logs, height = 220 }: Props) {
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-28)

  const data = sorted.map((l, i) => {
    const window = sorted.slice(Math.max(0, i - 6), i + 1)
    const avg7 = window.reduce((s, x) => s + x.sessionLoad, 0) / window.length
    return {
      date: formatDate(l.date),
      load: l.sessionLoad,
      avg: Math.round(avg7),
      rpe: l.rpe,
    }
  })

  if (data.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-ink-3 text-sm"
      >
        No session load data yet.
      </div>
    )
  }

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#1e1e2e" strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
          <YAxis stroke="#475569" tick={{ fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#16161f',
              border: '1px solid #1e1e2e',
              borderRadius: 8,
              fontSize: 11,
            }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Bar dataKey="load" name="Session load" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={rpeZoneColor(d.rpe).text} />
            ))}
          </Bar>
          <Line
            type="monotone"
            dataKey="avg"
            name="7-day avg"
            stroke="#ffffff"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export { BarChart }
