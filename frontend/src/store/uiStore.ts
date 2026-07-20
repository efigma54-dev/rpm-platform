import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  selectedPatientId: string | null
  activeAlerts: number
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setSelectedPatient: (id: string | null) => void
  setActiveAlerts: (count: number) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  selectedPatientId: null,
  activeAlerts: 0,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSelectedPatient: (id) => set({ selectedPatientId: id }),
  setActiveAlerts: (count) => set({ activeAlerts: count }),
}))
