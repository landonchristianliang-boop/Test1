import { Line, LineChart, ResponsiveContainer, Tooltip } from 'recharts'

interface Props {
  data: { date: string; value: number }[]
  color?: string
  height?: number
}

export function MiniChart({ data, color = '#d4ff00', height = 40 }: Props) {
  if (data.length === 0) {
    return <div className="h-10 w-full bg-surface-overlay rounded" />
  }
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#16161f',
              border: '1px solid #1e1e2e',
              borderRadius: 8,
              fontSize: 11,
            }}
            labelStyle={{ color: '#94a3b8' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
