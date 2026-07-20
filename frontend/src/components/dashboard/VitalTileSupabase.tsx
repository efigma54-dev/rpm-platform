/**
 * VitalTileSupabase — vital tile component using Supabase types
 * Displays individual vital reading with status and trend
 */
import { Heart, Droplets, Activity, Thermometer, Wind, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn, getVitalStatus } from '@/lib/utils'
import { Vitals } from '@/types/supabase'

export const VITAL_CFG = {
  heart_rate: { icon: Heart, label: 'Heart Rate', unit: 'bpm', color: '#FF4D6D' },
  spo2: { icon: Droplets, label: 'SpO₂', unit: '%', color: '#3B82F6' },
  systolic_bp: { icon: Activity, label: 'Systolic BP', unit: 'mmHg', color: '#8B5CF6' },
  diastolic_bp: { icon: Activity, label: 'Diastolic BP', unit: 'mmHg', color: '#8B5CF6' },
  temperature: { icon: Thermometer, label: 'Temperature', unit: '°C', color: '#F59E0B' },
  respiratory_rate: { icon: Wind, label: 'Resp. Rate', unit: 'bpm', color: '#10B981' },
} as const

export type VitalKey = keyof typeof VITAL_CFG

interface Props {
  vk: VitalKey
  reading: Vitals
}

export function VitalTileSupabase({ vk, reading }: Props) {
  const cfg = VITAL_CFG[vk]
  const Icon = cfg.icon
  const value = reading[vk] as number
  const status = getVitalStatus(vk, value)
  
  const getTrendIcon = () => {
    switch (status) {
      case 'critical':
      case 'warning':
        return <TrendingUp size={12} className="text-danger" />
      case 'normal':
        return <Minus size={12} className="text-success" />
      default:
        return <TrendingDown size={12} className="text-text-muted" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'critical':
        return 'text-danger'
      case 'warning':
        return 'text-warning'
      case 'normal':
        return 'text-success'
      default:
        return 'text-text-muted'
    }
  }

  const getBgColor = () => {
    switch (status) {
      case 'critical':
        return 'bg-danger/10'
      case 'warning':
        return 'bg-warning/10'
      case 'normal':
        return 'bg-success/10'
      default:
        return 'bg-bg-elevated'
    }
  }

  return (
    <div className={cn(
      'card-elevated p-4 transition-all duration-200 group',
      'hover:border-bg-border-light hover:-translate-y-1'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${cfg.color}15`, color: cfg.color }}
          >
            <Icon size={16} />
          </div>
          <span className="text-xs font-medium text-text-muted">{cfg.label}</span>
        </div>
        {getTrendIcon()}
      </div>

      {/* Value */}
      <div className="mb-2">
        <span className={cn(
          'text-2xl font-bold font-mono',
          getStatusColor()
        )}>
          {value}
        </span>
        <span className="text-sm text-text-muted ml-1">{cfg.unit}</span>
      </div>

      {/* Status bar */}
      <div className={cn(
        'w-full h-1 rounded-full',
        getBgColor()
      )}>
        <div 
          className={cn(
            'h-full rounded-full transition-all duration-300',
            status === 'critical' ? 'bg-danger w-full' :
            status === 'warning' ? 'bg-warning w-3/4' :
            status === 'normal' ? 'bg-success w-1/2' :
            'bg-text-muted w-1/4'
          )}
        />
      </div>

      {/* Timestamp */}
      {reading.timestamp && (
        <div className="mt-2 text-2xs text-text-muted">
          {new Date(reading.timestamp).toLocaleTimeString()}
        </div>
      )}
    </div>
  )
}
