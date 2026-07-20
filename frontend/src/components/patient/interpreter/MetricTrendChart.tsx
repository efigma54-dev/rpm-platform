import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendAnalysis } from '@/types'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MetricTrendChartProps {
  data: TrendAnalysis
}

export function MetricTrendChart({ data }: MetricTrendChartProps) {
  // Determine general trend for icon
  const firstVal = data.history[0]?.value || 0
  const lastVal = data.history[data.history.length - 1]?.value || 0
  
  const isUp = lastVal > firstVal
  const isDown = lastVal < firstVal
  const isStable = lastVal === firstVal

  return (
    <div className="bg-bg-card border border-bg-border rounded-2xl p-5">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="text-sm font-bold text-text-primary">{data.metricName} Trend</h4>
          <p className="text-xs text-text-muted mt-0.5">{data.insight}</p>
        </div>
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
          isUp ? "bg-warning/10 text-warning" : 
          isDown ? "bg-success/10 text-success" : 
          "bg-bg-secondary text-text-muted"
        )}>
          {isUp ? <TrendingUp size={16} /> : isDown ? <TrendingDown size={16} /> : <Minus size={16} />}
        </div>
      </div>
      
      <div className="h-48 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.history} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(var(--text-muted), 0.2)" />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'rgba(var(--text-muted), 1)', fontSize: 10 }}
              tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: 'short' })}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'rgba(var(--text-muted), 1)', fontSize: 10 }}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              labelStyle={{ color: 'rgba(var(--text-muted), 1)', fontSize: '12px' }}
              labelFormatter={(v) => new Date(v).toLocaleDateString()}
            />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="rgba(var(--brand), 1)" 
              strokeWidth={3}
              dot={{ fill: 'rgba(var(--brand), 1)', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
