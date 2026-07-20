import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format ISO date string */
export function formatDate(date: string, fmt = 'MMM d, yyyy') {
  return format(new Date(date), fmt)
}

/** Relative time (e.g. "2 minutes ago") */
export function timeAgo(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

/** Determine vital status based on value + thresholds */
export function getVitalStatus(
  vital: string,
  value: number
): 'normal' | 'warning' | 'critical' {
  const thresholds: Record<string, { warn: [number, number]; crit: [number, number] }> = {
    heart_rate:       { warn: [50, 100], crit: [40, 130] },
    spo2:             { warn: [94, 100], crit: [90, 100] },
    systolic_bp:      { warn: [90, 140], crit: [70, 180] },
    diastolic_bp:     { warn: [60, 90],  crit: [40, 110] },
    temperature:      { warn: [36, 37.5], crit: [35, 39]  },
    respiratory_rate: { warn: [12, 20],  crit: [8, 30]   },
  }

  const t = thresholds[vital]
  if (!t) return 'normal'

  if (value < t.crit[0] || value > t.crit[1]) return 'critical'
  if (value < t.warn[0] || value > t.warn[1]) return 'warning'
  return 'normal'
}

/** Format vital value with unit */
export function formatVital(vital: string, value: number): string {
  const units: Record<string, string> = {
    heart_rate:       `${value} bpm`,
    spo2:             `${value}%`,
    systolic_bp:      `${value} mmHg`,
    temperature:      `${value.toFixed(1)}°C`,
    respiratory_rate: `${value} /min`,
  }
  return units[vital] ?? String(value)
}

/** Capitalise first letter */
export function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/** Generate patient initials */
export function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

/** Status color class map */
export const statusColors = {
  stable:   'text-success  bg-success-muted  border-success/20',
  warning:  'text-warning  bg-warning-muted  border-warning/20',
  critical: 'text-danger   bg-danger-muted   border-danger/20',
  inactive: 'text-text-muted bg-bg-elevated  border-bg-border',
} as const

export const severityColors = {
  critical: 'text-danger  bg-danger-muted  border-danger/20',
  warning:  'text-warning bg-warning-muted border-warning/20',
  info:     'text-info    bg-info-muted    border-info/20',
} as const
