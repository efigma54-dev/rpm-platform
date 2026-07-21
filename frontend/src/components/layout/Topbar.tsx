/**
 * Topbar — minimal command bar, Linear/Vercel style
 */
import { Bell, Search } from 'lucide-react'
import { useUIStore } from '@/store/uiStore'
import { useLocation } from 'react-router-dom'

const META: Record<string, { title: string; crumb?: string }> = {
  // Provider routes
  '/dashboard': { title: 'Dashboard' },
  '/patients':  { title: 'Patients'  },
  '/alerts':    { title: 'Alerts'    },
  '/reports':   { title: 'Reports'   },
  '/settings':  { title: 'Settings'  },
  
  // Patient routes
  '/portal':    { title: 'Dashboard' },
  '/portal/book': { title: 'Book Appointment' },
  '/portal/appointments': { title: 'Appointments' },
  '/portal/records': { title: 'Medical Records' },
  '/portal/prescriptions': { title: 'Prescriptions' },
  '/portal/lab-reports': { title: 'Lab Reports' },
  '/portal/timeline': { title: 'Health Timeline' },
  '/portal/medications': { title: 'Medication Tracker' },
  '/portal/ai': { title: 'AI Assistant' },
  '/portal/notifications': { title: 'Notifications' },
  '/portal/profile': { title: 'Profile' },
  '/portal/settings': { title: 'Settings' },
}

export function Topbar() {
  const activeAlerts = useUIStore(s => s.activeAlerts)
  const { pathname } = useLocation()
  const base = '/' + pathname.split('/')[1]
  const meta = META[pathname] ?? META[base] ?? { title: 'MediPulse' }

  return (
    <header className="h-14 border-b border-bg-border bg-bg-secondary/60 backdrop-blur-md
                       flex items-center justify-between px-5 flex-shrink-0 sticky top-0 z-10">
      {/* breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-text-muted">
        <span>MediPulse</span>
        <span>/</span>
        <span className="text-text-primary font-medium">{meta.title}</span>
      </div>

      <div className="flex items-center gap-2">
        {/* ⌘K search hint */}
        <button className="hidden md:flex items-center gap-2 h-8 px-3 rounded-lg bg-bg-elevated border border-bg-border
                           text-text-muted text-xs hover:border-brand/30 hover:text-text-secondary transition-all">
          <Search size={12} />
          <span>Search…</span>
          <kbd className="ml-3 text-2xs bg-bg-card px-1.5 py-0.5 rounded font-mono border border-bg-border">⌘K</kbd>
        </button>

        {/* live pill */}
        <div className="real-time-update flex items-center gap-1.5 h-8 px-3 rounded-lg bg-success/10 border border-success/20">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          <span className="text-2xs text-success font-medium">Live</span>
        </div>

        {/* alerts */}
        <button aria-label="View alerts" className="relative w-8 h-8 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-all">
          <Bell size={15} className="mx-auto" />
          {activeAlerts > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger" />
          )}
        </button>
      </div>
    </header>
  )
}
