/**
 * AlertCardSupabase — alert card component using Supabase types
 * Displays alert information with acknowledge functionality
 */
import { useState } from 'react'
import { AlertTriangle, X, CheckCircle2, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Alert, AlertSeverity, AlertStatus } from '@/types/supabase'

interface Props {
  alert: Alert
  onAck: (id: string) => void
}

export function AlertCardSupabase({ alert, onAck }: Props) {
  const [isAcknowledging, setIsAcknowledging] = useState(false)

  const handleAcknowledge = async () => {
    if (isAcknowledging) return
    setIsAcknowledging(true)
    try {
      onAck(alert.id!)
    } finally {
      setIsAcknowledging(false)
    }
  }

  const getSeverityIcon = () => {
    switch (alert.severity) {
      case AlertSeverity.CRITICAL:
        return <AlertTriangle size={14} className="text-danger" />
      case AlertSeverity.WARNING:
        return <AlertTriangle size={14} className="text-warning" />
      case AlertSeverity.INFO:
        return <Info size={14} className="text-text-muted" />
      default:
        return <AlertTriangle size={14} className="text-text-muted" />
    }
  }

  const getSeverityColor = () => {
    switch (alert.severity) {
      case AlertSeverity.CRITICAL:
        return 'bg-danger/10 border-danger/25 text-danger'
      case AlertSeverity.WARNING:
        return 'bg-warning/10 border-warning/25 text-warning'
      case AlertSeverity.INFO:
        return 'bg-bg-elevated border-bg-border text-text-muted'
      default:
        return 'bg-bg-elevated border-bg-border text-text-muted'
    }
  }

  const getStatusBadge = () => {
    switch (alert.status) {
      case AlertStatus.ACTIVE:
        return (
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-danger/10 border border-danger/25">
            <div className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />
            <span className="text-2xs font-medium text-danger">Active</span>
          </div>
        )
      case AlertStatus.ACKNOWLEDGED:
        return (
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-warning/10 border border-warning/25">
            <CheckCircle2 size={8} className="text-warning" />
            <span className="text-2xs font-medium text-warning">Acknowledged</span>
          </div>
        )
      case AlertStatus.RESOLVED:
        return (
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-success/10 border border-success/25">
            <CheckCircle2 size={8} className="text-success" />
            <span className="text-2xs font-medium text-success">Resolved</span>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className={cn(
      'p-3 rounded-xl border transition-all duration-200',
      getSeverityColor()
    )}>
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          {getSeverityIcon()}
          <div>
            <p className="text-xs font-semibold text-text-primary">{alert.title}</p>
            <p className="text-2xs text-text-muted mt-0.5">
              {new Date(alert.created_at!).toLocaleString()}
            </p>
          </div>
        </div>
        {alert.status === AlertStatus.ACTIVE && (
          <button
            onClick={handleAcknowledge}
            disabled={isAcknowledging}
            className={cn(
              'w-6 h-6 rounded-md flex items-center justify-center transition-all',
              isAcknowledging 
                ? 'bg-bg-muted cursor-not-allowed' 
                : 'bg-bg-elevated hover:bg-bg-card text-text-muted hover:text-text-primary'
            )}
          >
            {isAcknowledging ? (
              <div className="animate-spin rounded-full h-3 w-3 border-b border-current" />
            ) : (
              <X size={12} />
            )}
          </button>
        )}
      </div>

      {/* Message */}
      <p className="text-xs text-text-secondary mb-2">{alert.message}</p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        {getStatusBadge()}
        {alert.vital_type && (
          <span className="text-2xs text-text-muted font-mono">
            {alert.vital_type}: {alert.vital_value}
          </span>
        )}
      </div>
    </div>
  )
}
