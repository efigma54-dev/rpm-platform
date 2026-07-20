import { useEffect, useState } from 'react'
import { Bell, Calendar, Info, ShieldAlert, Check } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { MockNotificationService } from '@/services/mockNotificationService'
import { AppNotification } from '@/types'
import { cn } from '@/lib/utils'

export default function PatientNotificationsPage() {
  const user = useAuthStore(s => s.user)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user?.id) {
      MockNotificationService.getNotifications(user.id).then(data => {
        setNotifications(data)
        setIsLoading(false)
      })
    }
  }, [user?.id])

  const handleMarkAsRead = (id: string) => {
    MockNotificationService.markAsRead(id).then(() => {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    })
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'Reminder': return <Calendar size={18} className="text-warning" />
      case 'Appointment_Confirmed': return <Check size={18} className="text-success" />
      case 'Appointment_Cancelled': return <ShieldAlert size={18} className="text-danger" />
      default: return <Info size={18} className="text-brand" />
    }
  }

  const getBgColor = (type: string) => {
    switch (type) {
      case 'Reminder': return 'bg-warning/10'
      case 'Appointment_Confirmed': return 'bg-success/10'
      case 'Appointment_Cancelled': return 'bg-danger/10'
      default: return 'bg-brand/10'
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in pb-20">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Notifications</h1>
        <p className="text-sm text-text-muted mt-1">Stay updated with your appointments and health alerts.</p>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-bg-elevated rounded-2xl animate-pulse" />)}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-bg-card rounded-2xl border border-bg-border border-dashed">
            <div className="w-16 h-16 rounded-full bg-bg-elevated flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-text-muted opacity-50" />
            </div>
            <p className="text-text-primary font-medium">No new notifications</p>
            <p className="text-sm text-text-muted mt-1">You're all caught up!</p>
          </div>
        ) : (
          notifications.map(notification => (
            <div 
              key={notification.id} 
              className={cn(
                "p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-4",
                notification.isRead 
                  ? "bg-bg-card border-bg-border opacity-70" 
                  : "bg-bg-secondary border-brand/30 shadow-sm"
              )}
            >
              <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5", getBgColor(notification.type))}>
                {getIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="text-sm font-bold text-text-primary truncate">{notification.title}</h4>
                  <span className="text-2xs text-text-muted whitespace-nowrap">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                  {notification.message}
                </p>
                {notification.linkUrl && (
                  <a href={notification.linkUrl} className="inline-block mt-2 text-xs font-semibold text-brand hover:underline">
                    View Details
                  </a>
                )}
              </div>
              {!notification.isRead && (
                <button 
                  onClick={() => handleMarkAsRead(notification.id)}
                  title="Mark as read"
                  className="w-8 h-8 flex items-center justify-center rounded-full text-brand bg-brand/10 hover:bg-brand/20 transition-colors flex-shrink-0"
                >
                  <Check size={14} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
