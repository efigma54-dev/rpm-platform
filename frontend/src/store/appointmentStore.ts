import { create } from 'zustand'
import { Appointment, ConsultationType } from '@/types'
import { MockAppointmentService } from '@/services/mockAppointmentService'

interface BookingData {
  doctorId: string | null
  doctorName: string | null
  doctorSpecialty: string | null
  date: string | null
  time: string | null
  type: ConsultationType | null
  reason: string
}

const initialBookingData: BookingData = {
  doctorId: null,
  doctorName: null,
  doctorSpecialty: null,
  date: null,
  time: null,
  type: null,
  reason: ''
}

interface AppointmentState {
  appointments: Appointment[]
  isLoading: boolean
  isBooking: boolean
  error: string | null
  
  // Booking Flow State
  currentStep: number
  bookingData: BookingData
  
  // Actions
  fetchUserAppointments: (patientId: string) => Promise<void>
  cancelAppointment: (id: string) => Promise<void>
  
  // Booking Flow Actions
  setStep: (step: number) => void
  updateBookingData: (data: Partial<BookingData>) => void
  resetBooking: () => void
  submitBooking: (patientId: string) => Promise<boolean>
}

export const useAppointmentStore = create<AppointmentState>((set, get) => ({
  appointments: [],
  isLoading: false,
  isBooking: false,
  error: null,
  
  currentStep: 1,
  bookingData: { ...initialBookingData },
  
  fetchUserAppointments: async (patientId) => {
    set({ isLoading: true, error: null })
    try {
      const appts = await MockAppointmentService.getUserAppointments(patientId)
      set({ appointments: appts, isLoading: false })
    } catch (err: any) {
      set({ error: err.message || 'Failed to load appointments', isLoading: false })
    }
  },
  
  cancelAppointment: async (id) => {
    try {
      // Optimistic update
      const { appointments } = get()
      set({
        appointments: appointments.map(a => a.id === id ? { ...a, status: 'Cancelled' } : a)
      })
      await MockAppointmentService.cancelAppointment(id)
    } catch (err) {
      console.error('Failed to cancel appointment', err)
      // Revert optimism if failed (for mock, it won't fail normally)
    }
  },
  
  setStep: (step) => set({ currentStep: step }),
  
  updateBookingData: (data) => set((state) => ({
    bookingData: { ...state.bookingData, ...data }
  })),
  
  resetBooking: () => set({
    currentStep: 1,
    bookingData: { ...initialBookingData },
    error: null,
  }),
  
  submitBooking: async (patientId) => {
    const { bookingData } = get()
    if (!bookingData.doctorId || !bookingData.date || !bookingData.time || !bookingData.type) {
      set({ error: 'Missing required booking fields' })
      return false
    }
    
    set({ isBooking: true, error: null })
    try {
      await MockAppointmentService.createAppointment({
        patientId,
        doctorId: bookingData.doctorId,
        doctorName: bookingData.doctorName!,
        doctorSpecialty: bookingData.doctorSpecialty!,
        date: bookingData.date,
        time: bookingData.time,
        type: bookingData.type,
        reasonForVisit: bookingData.reason,
      })
      set({ isBooking: false })
      return true
    } catch (err: any) {
      set({ error: err.message || 'Failed to book appointment', isBooking: false })
      return false
    }
  },
}))
