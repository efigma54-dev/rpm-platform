import { MedicalReport } from '@/types'

const STORAGE_KEY = 'medipulse_medical_reports_v1'

function getStoredReports(): MedicalReport[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch (e) {
    console.error('Error parsing stored medical reports', e)
  }
  return []
}

function saveReports(reports: MedicalReport[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
}

export const MockMedicalReportService = {
  async uploadReport(file: File, patientId: string): Promise<MedicalReport> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newReport: MedicalReport = {
          id: `rep-${Date.now().toString(36)}`,
          patientId,
          fileName: file.name,
          fileType: file.type,
          uploadDate: new Date().toISOString(),
          status: 'Processing',
        }
        const reports = getStoredReports()
        reports.push(newReport)
        saveReports(reports)
        resolve(newReport)
      }, 1500)
    })
  },

  async getReports(patientId: string): Promise<MedicalReport[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const reports = getStoredReports()
        resolve(reports.filter(r => r.patientId === patientId).sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()))
      }, 600)
    })
  },

  async getReportById(id: string): Promise<MedicalReport | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const reports = getStoredReports()
        resolve(reports.find(r => r.id === id) || null)
      }, 300)
    })
  },

  async updateReport(id: string, updates: Partial<MedicalReport>): Promise<MedicalReport> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const reports = getStoredReports()
        const idx = reports.findIndex(r => r.id === id)
        if (idx > -1) {
          reports[idx] = { ...reports[idx], ...updates }
          saveReports(reports)
          resolve(reports[idx])
        } else {
          reject(new Error('Report not found'))
        }
      }, 400)
    })
  },
  
  async deleteReport(id: string): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const reports = getStoredReports()
        saveReports(reports.filter(r => r.id !== id))
        resolve()
      }, 500)
    })
  }
}
