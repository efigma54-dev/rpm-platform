/**
 * VitalTile — canonical vital sign tile with live value + sparkline
 * Extracted from DashboardPage.tsx for reuse across pages
 */
import { useState, useEffect, useRef } from 'react'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { Heart, Droplets, Activity, Thermometer, Wind, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn, getVitalStatus } from '@/lib/utils'
import type { VitalReading } from '@/types'

/* ─── sparkline history simulator ───────────────────────────────── */
function useSparkHistory(patientId: string, vital: keyof VitalReading, live: number) {
  const [history, setHistory] = useState<{ v: number; t: number }[]>(() =>
    Array.from({ length: 20 }, (_, i) => ({
      v: live + Math.sin(i * 0.7) * 6 + (Math.random() - 0.5) * 4,
      t: Date.now() - (20 - i) * 5000,
    }))
  )
  useEffect(() => {
    setHistory(prev => [...prev.slice(-19), { v: live, t: Date.now() }])
  }, [live])
  return history
}

/* ─── animated counter ───────────────────────────────────────────── */
export function AnimCount({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const [val, setVal] = useState(0)
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1200, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setVal(parseFloat((ease * to).toFixed(decimals)))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [to, decimals])
  return <>{decimals ? val.toFixed(decimals) : val.toLocaleString()}</>
}

/* ─── tiny sparkline ─────────────────────────────────────────────── */
function Spark({ data, color }: { data: { v: number }[]; color: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5}
          fill={`url(#sg-${color.replace('#', '')})`} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

/* ─── status config ──────────────────────────────────────────────── */
export const VITAL_CFG = {
  heart_rate: { label: 'Heart Rate', unit: 'bpm', icon: Heart, color: '#FF4D6D', range: [60, 100] },
  spo2: { label: 'SpO₂', unit: '%', icon: Droplets, color: '#3B82F6', range: [95, 100] },
  systolic_bp: { label: 'Systolic BP', unit: 'mmHg', icon: Activity, color: '#7C5CFC', range: [90, 130] },
  temperature: { label: 'Temperature', unit: '°C', icon: Thermometer, color: '#F59E0B', range: [36.1, 37.5] },
  respiratory_rate: { label: 'Resp. Rate', unit: '/min', icon: Wind, color: '#10D9A4', range: [12, 18] },
} as const

export type VitalKey = keyof typeof VITAL_CFG

const STATUS_CLR = {
  normal: { ring: 'ring-0', dot: '#10D9A4', bar: 'bg-green-500' },
  warning: { ring: 'ring-1 ring-yellow-500/40', dot: '#F59E0B', bar: 'bg-yellow-500' },
  critical: { ring: 'ring-1 ring-red-500/50', dot: '#EF4444', bar: 'bg-red-500 animate-pulse' },
}

/* ─── Vital tile component ─────────────────────────────────────────── */
export function VitalTile({ vk, reading }: { vk: VitalKey; reading: VitalReading }) {
  const cfg = VITAL_CFG[vk]
  const Icon = cfg.icon
  const rawVal = reading[vk] as number
  const status = getVitalStatus(vk, rawVal)
  const sc = STATUS_CLR[status]
  const history = useSparkHistory(reading.patient_id, vk, rawVal)
  const [prev, setPrev] = useState(rawVal)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    if (rawVal !== prev) { setFlash(true); setPrev(rawVal); setTimeout(() => setFlash(false), 600) }
  }, [rawVal, prev])

  const trend = rawVal > prev ? 'up' : rawVal < prev ? 'down' : 'flat'

  return (
    <div className={cn(
      'group relative bg-gray-800 border border-gray-700 rounded-2xl p-4 flex flex-col gap-2 overflow-hidden',
      'hover:border-gray-600 hover:shadow-[0_4px_24px_rgba(0,0,0,0.3)] transition-all duration-300',
      sc.ring
    )}>
      {/* top row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}>
            <Icon size={13} style={{ color: cfg.color }} />
          </div>
          <span className="text-xs text-gray-400 font-medium tracking-wide">{cfg.label}</span>
        </div>
        <div className="relative w-2 h-2">
          <div className="absolute inset-0 rounded-full" style={{ color: sc.dot, background: sc.dot, opacity: 0.4, animation: status !== 'normal' ? 'ping 1.5s infinite' : 'none' }} />
          <div className="relative w-2 h-2 rounded-full" style={{ background: sc.dot }} />
        </div>
      </div>

      {/* value */}
      <div className="flex items-end justify-between gap-2">
        <p className={cn(
          'text-2xl font-bold text-gray-100 leading-none tracking-tight',
          flash && 'text-purple-400'
        )}>
          <AnimCount to={rawVal} />
          <span className="text-xs text-gray-500 font-medium ml-1">{cfg.unit}</span>
        </p>
        <div className={cn(
          'flex items-center gap-0.5 text-xs mb-0.5',
          trend === 'up' ? 'text-red-500' : trend === 'down' ? 'text-green-500' : 'text-gray-500'
        )}>
          {trend === 'up' ? <TrendingUp size={11} /> : trend === 'down' ? <TrendingDown size={11} /> : <Minus size={11} />}
          <span className="font-mono">{Math.abs(rawVal - prev).toFixed(1)}</span>
        </div>
      </div>

      {/* sparkline */}
      <div className="h-10 -mx-1 opacity-80 group-hover:opacity-100 transition-opacity">
        <Spark data={history} color={cfg.color} />
      </div>

      {/* range bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1 bg-bg-elevated rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${Math.min(100, Math.max(0, ((rawVal - cfg.range[0]) / (cfg.range[1] - cfg.range[0])) * 100))}%`,
              background: cfg.color,
              opacity: 0.7,
            }}
          />
        </div>
        <span className="text-2xs text-text-muted font-mono">{cfg.range[0]}–{cfg.range[1]}</span>
      </div>
    </div>
  )
}
