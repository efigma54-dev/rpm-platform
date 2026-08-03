import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { AppLayout }   from '@/components/layout/AppLayout'
import { RoleGate }    from '@/components/auth/RoleGate'
import { Skeleton }    from '@/components/ui/Skeleton'
import type { UserRole } from '@/types'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import NotFoundPage from '@/pages/NotFoundPage'
import { GlobalLoading } from '@/components/ui/GlobalLoading'
import { OfflineBanner } from '@/hooks/useOfflineDetection'
// ── Lazy pages ────────────────────────────────────────────────────
const HomePage          = lazy(() => import('./pages/HomePage'))
const LoginPage         = lazy(() => import('./pages/LoginPage'))
const DashboardPage     = lazy(() => import('./pages/DashboardPage'))
const PatientPortalPage = lazy(() => import('./pages/PatientPortalPage'))
const PatientBookAppointmentPage = lazy(() => import('./pages/PatientBookAppointmentPage'))
const PatientAppointmentsPage = lazy(() => import('./pages/PatientAppointmentsPage'))
const PatientMedicalRecordsPage = lazy(() => import('./pages/PatientMedicalRecordsPage'))
const PatientMedicationTrackerPage = lazy(() => import('./pages/PatientMedicationTrackerPage'))
const PatientHealthTimelinePage = lazy(() => import('./pages/PatientHealthTimelinePage'))
const PatientAIAssistantPage = lazy(() => import('./pages/PatientAIAssistantPage'))
const PatientPrescriptionsPage = lazy(() => import('./pages/PatientPrescriptionsPage'))
const PatientLabReportsPage = lazy(() => import('./pages/PatientLabReportsPage'))
const PatientNotificationsPage = lazy(() => import('./pages/PatientNotificationsPage'))
const PatientProfilePage = lazy(() => import('./pages/PatientProfilePage'))
const PatientSettingsPage = lazy(() => import('./pages/PatientSettingsPage'))
const PortfolioPage     = lazy(() => import('./pages/PortfolioPage'))
const PatientsPage      = lazy(() => import('./pages/PatientsPage'))
const PatientDetailPage = lazy(() => import('./pages/PatientDetailPage'))
const ReportsPage       = lazy(() => import('./pages/ReportsPage'))
const SettingsPage      = lazy(() => import('./pages/SettingsPage'))
// Phase 2: Medical AI Interpreter Routes
const PatientReportInterpreterPage = lazy(() => import('./pages/PatientReportInterpreterPage'))
const PatientReportHistoryPage = lazy(() => import('./pages/PatientReportHistoryPage'))
const PatientReportComparisonPage = lazy(() => import('./pages/PatientReportComparisonPage'))

// ── Page loader skeleton ──────────────────────────────────────────
function PageLoader() {
  return (
    <div className="space-y-4 p-6">
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card-elevated p-5 space-y-3">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )
}

// ── Blank loader for public pages ─────────────────────────────────
function BlankLoader() {
  return <div className="h-screen bg-[#06060A]" />
}

// ── Auth guard ────────────────────────────────────────────────────
function AuthGuard({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const isLoading = useAuthStore((s) => s.isLoading)

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-bg-primary">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

// ── Role-aware home redirect ──────────────────────────────────────
function HomeRedirect() {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'patient') return <Navigate to="/portal" replace />
  return <Navigate to="/dashboard" replace />
}

// ── Gated page wrapper ────────────────────────────────────────────
function Gated({ allow, children }: { allow: UserRole[]; children: React.ReactNode }) {
  return (
    <RoleGate allow={allow}>
      <Suspense fallback={<PageLoader />}>
        {children}
      </Suspense>
    </RoleGate>
  )
}

// ── Stub for pages not yet built ──────────────────────────────────
function Stub({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center h-64">
      <p className="text-text-muted text-sm">{name} — coming soon</p>
    </div>
  )
}

// ── Root App ──────────────────────────────────────────────────────
export default function App() {
  const initialize = useAuthStore((s) => s.initialize)
  const isLoading = useUIStore((s) => s.isLoading)
  
  useEffect(() => { initialize() }, [initialize])

  return (
    <ErrorBoundary>
      {isLoading && <GlobalLoading />}
      <OfflineBanner />
      <Routes>

      {/* ── Public routes ── */}
      <Route path="/" element={
        <Suspense fallback={<BlankLoader />}>
          <HomePage />
        </Suspense>
      } />

      <Route path="/login" element={
        <Suspense fallback={<BlankLoader />}>
          <LoginPage />
        </Suspense>
      } />

      <Route path="/portfolio" element={
        <Suspense fallback={<BlankLoader />}>
          <PortfolioPage />
        </Suspense>
      } />

      {/* ── Protected app shell ── */}
      <Route element={
        <AuthGuard>
          <AppLayout />
        </AuthGuard>
      }>
        {/* Smart redirect based on role */}
        <Route path="/app" element={<HomeRedirect />} />

        {/* Doctor / Nurse / Admin routes */}
        <Route path="/dashboard" element={
          <Gated allow={['doctor', 'nurse', 'admin']}>
            <DashboardPage />
          </Gated>
        } />

        <Route path="/patients" element={
          <Gated allow={['doctor', 'nurse', 'admin']}>
            <PatientsPage />
          </Gated>
        } />

        <Route path="/patients/:id" element={
          <Gated allow={['doctor', 'nurse', 'admin']}>
            <PatientDetailPage />
          </Gated>
        } />

        <Route path="/alerts" element={
          <Gated allow={['doctor', 'nurse', 'admin']}>
            <Stub name="Alerts" />
          </Gated>
        } />

        <Route path="/reports" element={
          <Gated allow={['doctor', 'admin']}>
            <ReportsPage />
          </Gated>
        } />

        <Route path="/settings" element={
          <Gated allow={['admin']}>
            <SettingsPage />
          </Gated>
        } />

        {/* Patient portal */}
        <Route path="/portal" element={
          <Gated allow={['patient']}>
            <PatientPortalPage />
          </Gated>
        } />
        <Route path="/portal/book" element={
          <Gated allow={['patient']}>
            <PatientBookAppointmentPage />
          </Gated>
        } />
        <Route path="/portal/appointments" element={
          <Gated allow={['patient']}>
            <PatientAppointmentsPage />
          </Gated>
        } />
        <Route path="/portal/records" element={
          <Gated allow={['patient']}>
            <PatientMedicalRecordsPage />
          </Gated>
        } />
        <Route path="/portal/prescriptions" element={
          <Gated allow={['patient']}>
            <PatientPrescriptionsPage />
          </Gated>
        } />
        <Route path="/portal/lab-reports" element={
          <Gated allow={['patient']}>
            <PatientLabReportsPage />
          </Gated>
        } />
        
        {/* Phase 2: Medical AI Interpreter Routes */}
        <Route path="/portal/report-interpreter" element={
          <Gated allow={['patient']}>
            <PatientReportInterpreterPage />
          </Gated>
        } />
        <Route path="/portal/report-history" element={
          <Gated allow={['patient']}>
            <PatientReportHistoryPage />
          </Gated>
        } />
        <Route path="/portal/report-comparison" element={
          <Gated allow={['patient']}>
            <PatientReportComparisonPage />
          </Gated>
        } />
        <Route path="/portal/timeline" element={
          <Gated allow={['patient']}>
            <PatientHealthTimelinePage />
          </Gated>
        } />
        <Route path="/portal/medications" element={
          <Gated allow={['patient']}>
            <PatientMedicationTrackerPage />
          </Gated>
        } />
        <Route path="/portal/ai" element={
          <Gated allow={['patient']}>
            <PatientAIAssistantPage />
          </Gated>
        } />
        <Route path="/portal/notifications" element={
          <Gated allow={['patient']}>
            <PatientNotificationsPage />
          </Gated>
        } />
        <Route path="/portal/profile" element={
          <Gated allow={['patient']}>
            <PatientProfilePage />
          </Gated>
        } />
        <Route path="/portal/settings" element={
          <Gated allow={['patient']}>
            <PatientSettingsPage />
          </Gated>
        } />

      </Route>

      {/* ── Fallback ── */}
      <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </ErrorBoundary>
  )
}
