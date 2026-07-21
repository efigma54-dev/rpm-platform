import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  selectedPatientId: string | null
  activeAlerts: number
  isLoading: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setSelectedPatient: (id: string | null) => void
  setActiveAlerts: (count: number) => void
  setLoading: (loading: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  selectedPatientId: null,
  activeAlerts: 0,
  isLoading: false,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSelectedPatient: (id) => set({ selectedPatientId: id }),
  setActiveAlerts: (count) => set({ activeAlerts: count }),
  setLoading: (loading) => set({ isLoading: loading }),
}))
