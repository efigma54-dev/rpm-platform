/**
 * RoleGate — renders children only for allowed roles
 * Shows a "No access" message otherwise
 */
import { ShieldAlert } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import type { UserRole } from '@/types'

interface Props {
  allow: UserRole[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function RoleGate({ allow, children, fallback }: Props) {
  const user = useAuthStore((s) => s.user)
  if (user && allow.includes(user.role)) return <>{children}</>
  if (fallback) return <>{fallback}</>
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
      <div className="w-12 h-12 rounded-2xl bg-danger/10 border border-danger/20 flex items-center justify-center">
        <ShieldAlert size={22} className="text-danger" />
      </div>
      <div>
        <p className="text-sm font-medium text-text-primary">Access Restricted</p>
        <p className="text-xs text-text-muted mt-1">
          Your role (<span className="text-text-secondary font-medium capitalize">{user?.role ?? 'unknown'}</span>) doesn't have permission to view this page.
        </p>
      </div>
    </div>
  )
}
