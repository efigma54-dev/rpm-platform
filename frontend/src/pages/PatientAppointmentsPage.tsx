import { useEffect, useState } from 'react'
import { Calendar, Clock, MapPin, Video, MoreVertical, Search, Filter, Trash2, CalendarClock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAppointmentStore } from '@/store/appointmentStore'
import { useAuthStore } from '@/store/authStore'
import { AppointmentStatus } from '@/types'

export default function PatientAppointmentsPage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const { appointments, isLoading, fetchUserAppointments, cancelAppointment, resetBooking } = useAppointmentStore()
  
  const [tab, setTab] = useState<AppointmentStatus>('Upcoming')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (user?.id) {
      fetchUserAppointments(user.id)
    }
  }, [user?.id])

  const handleReschedule = () => {
    resetBooking()
    navigate('/portal/book')
  }

  const filtered = appointments.filter(a => {
    if (a.status !== tab) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      return a.doctorName.toLowerCase().includes(q) || a.doctorSpecialty.toLowerCase().includes(q)
    }
    return true
  })

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">My Appointments</h1>
          <p className="text-sm text-text-muted mt-1">Manage your upcoming and past appointments.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-10 pl-9 pr-3 rounded-lg bg-bg-secondary border border-bg-border text-sm text-text-primary focus:outline-none focus:border-brand w-48 sm:w-64 transition-colors"
            />
          </div>
          <button aria-label="Filter appointments" className="h-10 w-10 flex items-center justify-center rounded-lg bg-bg-secondary border border-bg-border text-text-muted hover:text-text-primary transition-colors">
            <Filter size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-bg-border">
        {['Upcoming', 'Completed', 'Cancelled'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t as AppointmentStatus)}
            className={cn(
              "pb-3 text-sm font-medium transition-colors relative",
              tab === t ? "text-brand" : "text-text-muted hover:text-text-primary"
            )}
          >
            {t}
            {tab === t && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="h-32 bg-bg-elevated rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-bg-card rounded-2xl border border-bg-border border-dashed">
            <Calendar className="w-10 h-10 text-text-muted mx-auto mb-4 opacity-50" />
            <p className="text-text-primary font-medium">No {tab.toLowerCase()} appointments</p>
            <p className="text-sm text-text-muted mt-1">You don't have any {tab.toLowerCase()} appointments to show.</p>
            {tab === 'Upcoming' && (
              <button onClick={handleReschedule} className="btn btn-primary mt-6">Book an Appointment</button>
            )}
          </div>
        ) : (
          filtered.map(app => (
            <div key={app.id} className="card-elevated p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-brand/30 hover:shadow-md group">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-muted text-brand font-bold text-lg flex items-center justify-center flex-shrink-0">
                  {app.doctorName.split(' ')[1]?.[0] || app.doctorName[0]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-text-primary">{app.doctorName}</h3>
                  <p className="text-xs text-text-muted mb-2">{app.doctorSpecialty}</p>
                  
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary bg-bg-secondary px-2 py-1 rounded-md">
                      <Calendar size={12} className="text-text-muted" /> 
                      {new Date(app.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary bg-bg-secondary px-2 py-1 rounded-md">
                      <Clock size={12} className="text-text-muted" /> {app.time}
                    </div>
                    <div className={cn("flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md", 
                      app.type === 'Video Visit' ? 'bg-brand/10 text-brand' : 'bg-success/10 text-success'
                    )}>
                      {app.type === 'Video Visit' ? <Video size={12} /> : <MapPin size={12} />}
                      {app.type}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:ml-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-bg-border sm:border-t-0">
                {app.status === 'Upcoming' && (
                  <>
                    {app.type === 'Video Visit' && (
                      <button className="btn btn-primary btn-sm flex-1 sm:flex-none justify-center">Join Call</button>
                    )}
                    <button 
                      onClick={handleReschedule}
                      className="btn btn-outline btn-sm flex-1 sm:flex-none justify-center flex items-center gap-1.5"
                    >
                      <CalendarClock size={14} /> Reschedule
                    </button>
                    <button 
                      onClick={() => {
                        if(confirm('Are you sure you want to cancel this appointment?')) {
                          cancelAppointment(app.id)
                        }
                      }}
                      className="btn btn-outline btn-sm text-danger hover:bg-danger/10 border-danger/20 flex-1 sm:flex-none justify-center flex items-center gap-1.5"
                    >
                      <Trash2 size={14} /> Cancel
                    </button>
                  </>
                )}
                {app.status === 'Completed' && (
                  <button className="btn btn-outline btn-sm flex-1 sm:flex-none justify-center">View Summary</button>
                )}
                {app.status === 'Cancelled' && (
                  <button onClick={handleReschedule} className="btn btn-outline btn-sm flex-1 sm:flex-none justify-center">Rebook</button>
                )}
                <button aria-label="More options" className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-bg-elevated hover:text-text-primary transition-colors hidden sm:flex">
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  )
}
