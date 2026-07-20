export interface Doctor {
  id: string
  name: string
  specialty: string
  experience: number // years
  hospital: string
  rating: number
  reviews: number
  consultationFee: number
  languages: string[]
  avatarUrl?: string
  bio: string
}

export interface TimeSlot {
  id: string
  date: string // YYYY-MM-DD
  time: string // HH:mm AM/PM
  isAvailable: boolean
}

export type ConsultationType = 'Video Visit' | 'In-person'
export type AppointmentStatus = 'Upcoming' | 'Completed' | 'Cancelled'

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  doctorName: string
  doctorSpecialty: string
  date: string
  time: string
  type: ConsultationType
  status: AppointmentStatus
  reasonForVisit: string
  createdAt: string
  receiptUrl?: string
}

export type NotificationType = 'Appointment_Confirmed' | 'Appointment_Cancelled' | 'Reminder' | 'System'

export interface AppNotification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  createdAt: string
  linkUrl?: string
}
