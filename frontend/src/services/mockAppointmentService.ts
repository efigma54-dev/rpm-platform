import { Appointment, ConsultationType } from '@/types'

const STORAGE_KEY = 'medipulse_appointments_v1'

function getStoredAppointments(): Appointment[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch (e) {
    console.error('Error parsing stored appointments', e)
  }
  return []
}

function saveAppointments(appointments: Appointment[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments))
}

export const MockAppointmentService = {
  async createAppointment(data: Omit<Appointment, 'id' | 'status' | 'createdAt'>): Promise<Appointment> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newAppt: Appointment = {
          ...data,
          id: `apt-${Date.now().toString(36)}`,
          status: 'Upcoming',
          createdAt: new Date().toISOString(),
        }
        const appointments = getStoredAppointments()
        appointments.push(newAppt)
        saveAppointments(appointments)
        resolve(newAppt)
      }, 800)
    })
  },

  async getUserAppointments(patientId: string): Promise<Appointment[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const appointments = getStoredAppointments()
        resolve(appointments.filter(a => a.patientId === patientId).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()))
      }, 400)
    })
  },

  async cancelAppointment(appointmentId: string): Promise<Appointment> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const appointments = getStoredAppointments()
        const idx = appointments.findIndex(a => a.id === appointmentId)
        if (idx > -1) {
          appointments[idx].status = 'Cancelled'
          saveAppointments(appointments)
          resolve(appointments[idx])
        } else {
          reject(new Error('Appointment not found'))
        }
      }, 600)
    })
  },

  async rescheduleAppointment(appointmentId: string, newDate: string, newTime: string, newType: ConsultationType): Promise<Appointment> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const appointments = getStoredAppointments()
        const idx = appointments.findIndex(a => a.id === appointmentId)
        if (idx > -1) {
          appointments[idx].date = newDate
          appointments[idx].time = newTime
          appointments[idx].type = newType
          appointments[idx].status = 'Upcoming'
          saveAppointments(appointments)
          resolve(appointments[idx])
        } else {
          reject(new Error('Appointment not found'))
        }
      }, 600)
    })
  }
}
