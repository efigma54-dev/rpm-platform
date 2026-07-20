export type RiskLevel = 'Low' | 'Moderate' | 'High'

export interface HealthMetric {
  id: string
  name: string
  value: number | string
  unit: string
  referenceRange: string
  status: 'Normal' | 'Abnormal'
  trend?: 'up' | 'down' | 'stable'
  description?: string // AI generated simple explanation
}

export interface TrendAnalysis {
  metricId: string
  metricName: string
  history: { date: string; value: number }[]
  insight: string
}

export interface MedicalInsight {
  category: string
  findings: string[]
  severity: RiskLevel
}

export interface DoctorSummary {
  overview: string
  keyMetrics: HealthMetric[]
  criticalFindings: string[]
  recommendedQuestions: string[]
}

export interface ReportSection {
  title: string
  content: string
}

export interface MedicalReport {
  id: string
  patientId: string
  fileName: string
  fileType: string
  uploadDate: string
  status: 'Processing' | 'Completed' | 'Failed'
  
  // OCR Extracted
  rawText?: string
  
  // AI Analyzed
  overallScore?: number
  riskLevel?: RiskLevel
  metrics?: HealthMetric[]
  insights?: MedicalInsight[]
  doctorSummary?: DoctorSummary
  
  // Comparison
  previousReportId?: string
}
