/**
 * AlertCard — unified alert component with expanded/compact modes
 * Merges AlertRow from DashboardPage.tsx with best parts of old AlertItem.tsx
 */
import { Clock, CheckCircle2, XOctagon, AlertTriangle, Info } from 'lucide-react'
import { cn, timeAgo } from '@/lib/utils'
import type { Alert } from '@/types'

interface Props {
  alert: Alert;
  onAck?: (id: string) => void;
  onResolve?: (id: string) => void;
  expanded?: boolean;
}

const SEV_CFG = {
  critical: { icon: XOctagon, color: '#EF4444', bg: 'bg-red-900/10  border-red-700/20', label: 'Critical' },
  warning: { icon: AlertTriangle, color: '#F59E0B', bg: 'bg-yellow-900/10 border-yellow-700/20', label: 'Warning' },
  info: { icon: Info, color: '#3B82F6', bg: 'bg-blue-900/10    border-blue-700/20', label: 'Info' },
}

export function AlertCard({ alert, onAck, onResolve, expanded = false }: Props) {
  const sc = SEV_CFG[alert.severity]
  const Icon = sc.icon

  return (
    <div className={cn(
      'flex gap-3 p-3 rounded-xl border transition-all duration-200 hover:brightness-110',
      expanded ? 'p-4 gap-4' : 'p-3 gap-3',
      sc.bg
    )}>
      <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
        expanded ? 'w-8 h-8 mt-0.5' : 'w-7 h-7 mt-0.5')}
        style={{ background: `${sc.color}18` }}>
        <Icon size={expanded ? 15 : 13} style={{ color: sc.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn('font-medium text-text-primary leading-snug',
            expanded ? 'text-sm' : 'text-xs')}>{alert.title}</p>
          <span className="flex items-center gap-1 text-2xs text-text-muted flex-shrink-0 whitespace-nowrap">
            <Clock size={expanded ? 10 : 9} />{timeAgo(alert.created_at || '')}
          </span>
        </div>
        {alert.patient_name && (
          <p className="text-2xs text-text-muted mt-0.5">{alert.patient_name}</p>
        )}
        <p className={cn('text-text-secondary mt-1 leading-relaxed line-clamp-2',
          expanded ? 'text-xs' : 'text-2xs')}>{alert.message}</p>

        {/* Expanded mode details */}
        {expanded && alert.vital_type && alert.vital_value && (
          <div className="mt-2 text-2xs text-text-muted font-mono">
            {alert.vital_type}: {alert.vital_value}
            {alert.threshold_breached && ` · Threshold: ${alert.threshold_breached}`}
          </div>
        )}


        {/* Actions */}
        {alert.status === 'active' && onAck && (
          <button
            onClick={() => onAck(alert.id || '')}
            className="mt-2 text-2xs text-text-muted hover:text-success transition-colors flex items-center gap-1"
          >
            <CheckCircle2 size={10} /> Acknowledge
          </button>
        )}

        {expanded && alert.status === 'active' && onResolve && (
          <button
            onClick={() => onResolve(alert.id || '')}
            className="mt-2 ml-3 text-2xs text-text-muted hover:text-info transition-colors flex items-center gap-1"
          >
            <CheckCircle2 size={10} /> Resolve
          </button>
        )}
      </div>
    </div>
  )
}
