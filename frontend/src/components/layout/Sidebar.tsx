/**
 * Sidebar — command-center nav, Linear/Vercel inspired
 * Collapsed: 56px icon rail. Expanded: 220px with labels.
 */
import { NavLink, useLocation } from 'react-router-dom'
import {
  Activity, Users, Bell, BarChart2, Settings,
  ChevronLeft, Stethoscope, LogOut, LayoutDashboard,
  CalendarPlus, Calendar, FileText, Pill, TestTubes,
  History, CheckSquare, Bot, User
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/uiStore'
import { useAuthStore } from '@/store/authStore'

type NavItem = { to: string; icon: any; label: string; roles?: string[] }

const ALL_NAV: NavItem[] = [
  // Provider nav
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard',  roles: ['doctor','nurse','admin'] },
  { to: '/patients',  icon: Users,           label: 'Patients',   roles: ['doctor','nurse','admin'] },
  { to: '/alerts',    icon: Bell,            label: 'Alerts',     roles: ['doctor','nurse','admin'] },
  { to: '/reports',   icon: BarChart2,       label: 'Reports',    roles: ['doctor','admin']         },
  { to: '/settings',  icon: Settings,        label: 'Settings',   roles: ['admin']                  },

  // Patient nav
  { to: '/portal',                   icon: LayoutDashboard, label: 'Dashboard',         roles: ['patient'] },
  { to: '/portal/book',              icon: CalendarPlus,    label: 'Book Appointment',  roles: ['patient'] },
  { to: '/portal/appointments',      icon: Calendar,        label: 'Appointments',      roles: ['patient'] },
  { to: '/portal/records',           icon: FileText,        label: 'Medical Records',   roles: ['patient'] },
  { to: '/portal/prescriptions',     icon: Pill,            label: 'Prescriptions',     roles: ['patient'] },
  { to: '/portal/report-interpreter', icon: TestTubes,       label: 'Report Interpreter',roles: ['patient'] },
  { to: '/portal/timeline',          icon: History,         label: 'Health Timeline',   roles: ['patient'] },
  { to: '/portal/medications',       icon: CheckSquare,     label: 'Medication Tracker',roles: ['patient'] },
  { to: '/portal/ai',                icon: Bot,             label: 'AI Assistant',      roles: ['patient'] },
  { to: '/portal/notifications',     icon: Bell,            label: 'Notifications',     roles: ['patient'] },
  { to: '/portal/profile',           icon: User,            label: 'Profile',           roles: ['patient'] },
  { to: '/portal/settings',          icon: Settings,        label: 'Settings',          roles: ['patient'] },
]

export function Sidebar() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const activeAlerts = useUIStore((s) => s.activeAlerts)
  const user = useAuthStore((s) => s.user)
  const signOut = useAuthStore((s) => s.signOut)
  const { pathname } = useLocation()

  const navItems = ALL_NAV.filter(n => !n.roles || (user?.role && n.roles.includes(user.role)))
  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() ?? 'U'

  return (
    <aside className={cn(
      'relative flex flex-col bg-bg-secondary border-r border-bg-border flex-shrink-0 transition-all duration-300 ease-in-out',
      sidebarOpen ? 'w-[220px]' : 'w-14'
    )}>

      {/* Logo */}
      <div className={cn(
        'flex items-center h-14 border-b border-bg-border px-3 flex-shrink-0 overflow-hidden',
        !sidebarOpen && 'justify-center'
      )}>
        <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center flex-shrink-0 shadow-brand">
          <Stethoscope size={14} className="text-white" />
        </div>
        {sidebarOpen && (
          <div className="ml-2.5 overflow-hidden">
            <p className="text-xs font-semibold text-text-primary leading-none">MediPulse</p>
            <p className="text-2xs text-text-muted mt-0.5 capitalize">{user?.role}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto no-scrollbar">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = pathname === to || (to !== '/' && to !== '/portal' && to !== '/dashboard' && pathname.startsWith(to + '/'))
          return (
            <NavLink
              key={to}
              to={to}
              title={!sidebarOpen ? label : undefined}
              className={cn(
                'relative flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all duration-150',
                active
                  ? 'bg-brand-muted text-brand-light'
                  : 'text-text-muted hover:text-text-primary hover:bg-bg-elevated',
                !sidebarOpen && 'justify-center px-0'
              )}
            >
              <Icon size={16} className="flex-shrink-0" />
              {sidebarOpen && <span className="truncate">{label}</span>}

              {/* alert badge */}
              {label === 'Alerts' && activeAlerts > 0 && (
                <span className={cn(
                  'flex items-center justify-center font-bold rounded-full bg-danger text-white',
                  sidebarOpen
                    ? 'ml-auto text-2xs min-w-[18px] h-[18px] px-1'
                    : 'absolute -top-0.5 -right-0.5 w-3 h-3 text-[8px]'
                )}>
                  {sidebarOpen ? (activeAlerts > 99 ? '99+' : activeAlerts) : ''}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div className={cn('border-t border-bg-border p-2 flex-shrink-0', !sidebarOpen && 'flex justify-center')}>
        {sidebarOpen ? (
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl">
            <div className="w-6 h-6 rounded-lg bg-brand-muted border border-brand/20 flex items-center justify-center flex-shrink-0">
              <span className="text-2xs font-semibold text-brand-light">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-2xs font-medium text-text-primary truncate">{user?.full_name}</p>
              <p className="text-2xs text-text-muted capitalize">{user?.role}</p>
            </div>
            <button onClick={signOut} className="text-text-muted hover:text-danger transition-colors p-1 rounded">
              <LogOut size={12} />
            </button>
          </div>
        ) : (
          <button onClick={signOut} title="Sign out"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-danger transition-colors">
            <LogOut size={14} />
          </button>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-bg-elevated border border-bg-border
                   flex items-center justify-center text-text-muted hover:text-text-primary transition-all z-10
                   shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
      >
        <ChevronLeft size={11} className={cn('transition-transform duration-300', !sidebarOpen && 'rotate-180')} />
      </button>
    </aside>
  )
}
