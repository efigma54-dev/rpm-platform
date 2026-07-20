/**
 * useRoleGuard — checks if the current user has one of the allowed roles
 * Usage: const { allowed, redirect } = useRoleGuard(['doctor', 'nurse'])
 */
import { useAuthStore } from '@/store/authStore'
import type { UserRole } from '@/types'

export function useRoleGuard(allowedRoles: UserRole[]) {
  const user = useAuthStore((s) => s.user)
  if (!user) return { allowed: false, role: null }
  const allowed = allowedRoles.includes(user.role)
  return { allowed, role: user.role }
}

/** Returns true if the user can manage patients (doctor, nurse, admin) */
export function useIsClinicianOrAdmin() {
  return useRoleGuard(['doctor', 'nurse', 'admin'])
}

/** Returns true if the user is a patient (limited read-only view) */
export function useIsPatient() {
  return useRoleGuard(['patient'])
}
