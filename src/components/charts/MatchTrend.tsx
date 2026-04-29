import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MatchReport } from '@/types'
import { formatDate } from '@/lib/utils'

interface Props {
  matches: MatchReport[]
  height?: number
}

export function MatchTrend({ matches, height = 200 }: Props) {
  const data = [...matches]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({
      date: formatDate(m.date),
      rating: m.overallRating,
      opp: m.opponent,
    }))

  if (data.length < 3) return null

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#1e1e2e" strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 10 }} />
          <YAxis domain={[0, 10]} stroke="#475569" tick={{ fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#16161f',
              border: '1px solid #1e1e2e',
              borderRadius: 8,
              fontSize: 11,
            }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Line
            type="monotone"
            dataKey="rating"
            name="Rating"
            stroke="#d4ff00"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#d4ff00' }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
