import { create } from 'zustand'
import { Doctor } from '@/types'
import { MockDoctorService } from '@/services/mockDoctorService'

interface DoctorState {
  doctors: Doctor[]
  selectedDoctor: Doctor | null
  specialties: string[]
  isLoading: boolean
  error: string | null
  
  // Actions
  fetchDoctors: (query?: string, specialty?: string, hospital?: string) => Promise<void>
  fetchSpecialties: () => Promise<void>
  selectDoctor: (doctor: Doctor | null) => void
}

export const useDoctorStore = create<DoctorState>((set) => ({
  doctors: [],
  selectedDoctor: null,
  specialties: [],
  isLoading: false,
  error: null,
  
  fetchDoctors: async (query, specialty, hospital) => {
    set({ isLoading: true, error: null })
    try {
      const doctors = await MockDoctorService.searchDoctors(query, specialty, hospital)
      set({ doctors, isLoading: false })
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch doctors', isLoading: false })
    }
  },
  
  fetchSpecialties: async () => {
    try {
      const specialties = await MockDoctorService.getSpecialties()
      set({ specialties })
    } catch (err) {
      console.error('Failed to fetch specialties', err)
    }
  },
  
  selectDoctor: (doctor) => set({ selectedDoctor: doctor }),
}))
