import { create } from 'zustand'
import { MedicalReport } from '@/types'
import { MockMedicalReportService } from '@/services/mockMedicalReportService'
import { MockMedicalAIService } from '@/services/mockMedicalAIService'

interface MedicalReportState {
  reports: MedicalReport[]
  activeReport: MedicalReport | null
  isLoading: boolean
  isUploading: boolean
  isAnalyzing: boolean
  error: string | null
  
  // Actions
  fetchReports: (patientId: string) => Promise<void>
  uploadReport: (file: File, patientId: string) => Promise<string | null> // returns new report ID
  analyzeReport: (reportId: string) => Promise<void>
  setActiveReport: (id: string | null) => void
  deleteReport: (id: string) => Promise<void>
}

export const useMedicalReportStore = create<MedicalReportState>((set, get) => ({
  reports: [],
  activeReport: null,
  isLoading: false,
  isUploading: false,
  isAnalyzing: false,
  error: null,
  
  fetchReports: async (patientId) => {
    set({ isLoading: true, error: null })
    try {
      const reports = await MockMedicalReportService.getReports(patientId)
      set({ reports, isLoading: false })
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch reports', isLoading: false })
    }
  },
  
  uploadReport: async (file, patientId) => {
    set({ isUploading: true, error: null })
    try {
      const newReport = await MockMedicalReportService.uploadReport(file, patientId)
      set(state => ({
        reports: [newReport, ...state.reports],
        isUploading: false,
        activeReport: newReport
      }))
      return newReport.id
    } catch (err: any) {
      set({ error: err.message || 'Failed to upload report', isUploading: false })
      return null
    }
  },

  analyzeReport: async (reportId) => {
    set({ isAnalyzing: true, error: null })
    try {
      const updates = await MockMedicalAIService.analyzeReport(reportId)
      const updatedReport = await MockMedicalReportService.updateReport(reportId, updates)
      
      set(state => ({
        reports: state.reports.map(r => r.id === reportId ? updatedReport : r),
        activeReport: state.activeReport?.id === reportId ? updatedReport : state.activeReport,
        isAnalyzing: false
      }))
    } catch (err: any) {
      set({ error: err.message || 'Failed to analyze report', isAnalyzing: false })
    }
  },
  
  setActiveReport: (id) => {
    if (!id) {
      set({ activeReport: null })
      return
    }
    const report = get().reports.find(r => r.id === id) || null
    set({ activeReport: report })
  },
  
  deleteReport: async (id) => {
    try {
      await MockMedicalReportService.deleteReport(id)
      set(state => ({
        reports: state.reports.filter(r => r.id !== id),
        activeReport: state.activeReport?.id === id ? null : state.activeReport
      }))
    } catch (err) {
      console.error('Failed to delete report', err)
    }
  }
}))
