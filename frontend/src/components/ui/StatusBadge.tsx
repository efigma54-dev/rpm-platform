import { cn } from '@/lib/utils'
import type { PatientStatus, AlertSeverity } from '@/types'

interface Props {
  status?: PatientStatus
  severity?: AlertSeverity
  pulse?: boolean
  className?: string
}

const patientMap: Record<PatientStatus, { label: string; cls: string }> = {
  stable: { label: 'Stable', cls: 'bg-green-900/30 text-green-400 border-green-700' },
  warning: { label: 'Warning', cls: 'bg-yellow-900/30 text-yellow-400 border-yellow-700' },
  critical: { label: 'Critical', cls: 'bg-red-900/30 text-red-400 border-red-700' },
  inactive: { label: 'Inactive', cls: 'text-gray-500 bg-gray-800 border-gray-700' },
}

const severityMap: Record<AlertSeverity, { label: string; cls: string }> = {
  critical: { label: 'Critical', cls: 'bg-red-900/30 text-red-400 border-red-700' },
  warning: { label: 'Warning', cls: 'bg-yellow-900/30 text-yellow-400 border-yellow-700' },
  info: { label: 'Info', cls: 'bg-blue-900/30 text-blue-400 border-blue-700' },
}

export function StatusBadge({ status, severity, pulse, className }: Props) {
  const entry = status ? patientMap[status] : severity ? severityMap[severity] : null
  if (!entry) return null
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border', entry.cls, className)}>
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-current" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current" />
        </span>
      )}
      {entry.label}
    </span>
  )
}
