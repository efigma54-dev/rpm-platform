import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import type { VitalReading } from '@/types'

interface VitalChartProps {
  data: VitalReading[]
  vitalType: keyof Omit<VitalReading, 'id' | 'patient_id' | 'timestamp' | 'created_at'>
  title: string
  unit: string
  color: string
  height?: number
}

export default function VitalChart({
  data,
  vitalType,
  title,
  unit,
  color,
  height = 300
}: VitalChartProps) {
  // Transform data for Recharts
  const chartData = data
    .slice()
    .reverse()
    .map(reading => ({
      timestamp: format(new Date(reading.timestamp), 'HH:mm'),
      value: reading[vitalType] as number,
      fullTimestamp: reading.timestamp
    }))

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-100">
            {format(new Date(payload[0].payload.fullTimestamp), 'MMM dd, yyyy HH:mm')}
          </p>
          <p className="text-lg font-bold" style={{ color }}>
            {payload[0].value} {unit}
          </p>
        </div>
      )
    }
    return null
  }

  const getDomain = () => {
    if (chartData.length === 0) return [0, 100]

    const values = chartData.map(d => d.value)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const padding = (max - min) * 0.1

    return [Math.max(0, min - padding), max + padding]
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-100">{title}</h3>
        <p className="text-sm text-gray-400">Last 24 hours</p>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
          <XAxis
            dataKey="timestamp"
            stroke="#94A3B8"
            fontSize={12}
            tickLine={false}
          />
          <YAxis
            stroke="#94A3B8"
            fontSize={12}
            tickLine={false}
            domain={getDomain()}
            tickFormatter={(value) => `${value}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6, fill: color, stroke: '#fff', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

interface VitalsChartsProps {
  vitals: VitalReading[]
}

export function VitalsCharts({ vitals }: VitalsChartsProps) {
  // Filter data for last 24 hours
  const last24Hours = vitals.filter(reading => {
    const readingTime = new Date(reading.timestamp)
    const now = new Date()
    const hoursDiff = (now.getTime() - readingTime.getTime()) / (1000 * 60 * 60)
    return hoursDiff <= 24
  })

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <VitalChart
        data={last24Hours}
        vitalType="heart_rate"
        title="Heart Rate"
        unit="bpm"
        color="#EF4444"
      />

      <VitalChart
        data={last24Hours}
        vitalType="spo2"
        title="Blood Oxygen (SpO2)"
        unit="%"
        color="#3B82F6"
      />

      <VitalChart
        data={last24Hours}
        vitalType="systolic_bp"
        title="Systolic Blood Pressure"
        unit="mmHg"
        color="#7C5CFC"
      />

      <VitalChart
        data={last24Hours}
        vitalType="temperature"
        title="Temperature"
        unit="°C"
        color="#F59E0B"
      />
    </div>
  )
}
