import { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: 'doctor' | 'patient' | 'admin'
  fallbackPath?: string
}

export default function ProtectedRoute({
  children,
  requiredRole,
  fallbackPath = '/login'
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuthStore()
  const location = useLocation()

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          <p className="text-text-muted text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />
  }

  // Check role requirements
  if (requiredRole) {
    const userRole = (user as any).user_metadata?.role || (user as any).app_metadata?.role

    if (userRole !== requiredRole && userRole !== 'admin') {
      // Redirect to appropriate dashboard based on role
      const redirectPath = userRole === 'patient' ? '/patient-portal' : '/dashboard'
      return <Navigate to={redirectPath} replace />
    }
  }

  return <>{children}</>
}

// Higher-order component for role-based routes
export function withRole<P extends object>(
  Component: React.ComponentType<P>,
  requiredRole: 'doctor' | 'patient' | 'admin'
) {
  return function WrappedComponent(props: P) {
    return (
      <ProtectedRoute requiredRole={requiredRole}>
        <Component {...props} />
      </ProtectedRoute>
    )
  }
}
