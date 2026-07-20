import { AppNotification } from '@/types'

export const MockNotificationService = {
  async getNotifications(userId: string): Promise<AppNotification[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: 'n1',
            userId,
            type: 'System',
            title: 'Welcome to MediPulse',
            message: 'Your health portal is ready. Complete your profile to get started.',
            isRead: false,
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          {
            id: 'n2',
            userId,
            type: 'Reminder',
            title: 'Upcoming Appointment',
            message: 'You have a Cardiology consultation tomorrow at 10:00 AM.',
            isRead: false,
            createdAt: new Date(Date.now() - 3600000).toISOString(),
            linkUrl: '/portal/appointments'
          }
        ])
      }, 300)
    })
  },

  async markAsRead(notificationId: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 200)
    })
  }
}
