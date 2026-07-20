import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useMedicalReportStore } from '@/store/medicalReportStore'
import { MetricTrendChart } from '@/components/patient/interpreter/MetricTrendChart'
import { TrendAnalysis } from '@/types'
import { Activity, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function PatientReportComparisonPage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const { reports, fetchReports } = useMedicalReportStore()
  const [trends, setTrends] = useState<TrendAnalysis[]>([])

  useEffect(() => {
    if (user?.id) fetchReports(user.id)
  }, [user?.id])

  useEffect(() => {
    // Generate mock trends based on report history if we have at least 2 reports
    // In a real app, the AI backend would compute these trends across all uploaded reports
    if (reports.length > 0) {
      const mockTrends: TrendAnalysis[] = [
        {
          metricId: 'm1',
          metricName: 'Hemoglobin',
          insight: 'Hemoglobin has been gradually decreasing over the last 6 months.',
          history: [
            { date: '2025-01-15', value: 14.2 },
            { date: '2025-07-20', value: 13.5 },
            { date: '2026-07-13', value: 11.2 },
          ]
        },
        {
          metricId: 'm3',
          metricName: 'Cholesterol (LDL)',
          insight: 'LDL has shown a steady upward trend. Dietary intervention may be needed.',
          history: [
            { date: '2025-01-15', value: 110 },
            { date: '2025-07-20', value: 125 },
            { date: '2026-07-13', value: 145 },
          ]
        },
        {
          metricId: 'm2',
          metricName: 'Blood Sugar (Fasting)',
          insight: 'Blood sugar remains extremely stable within the healthy range.',
          history: [
            { date: '2025-01-15', value: 92 },
            { date: '2025-07-20', value: 94 },
            { date: '2026-07-13', value: 95 },
          ]
        }
      ]
      setTrends(mockTrends)
    }
  }, [reports])

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <button 
            onClick={() => navigate('/portal/report-history')}
            className="text-text-muted hover:text-text-primary flex items-center gap-1 text-sm font-semibold mb-3 transition-colors"
          >
            <ArrowLeft size={16} /> Back to History
          </button>
          <h1 className="text-2xl font-bold text-text-primary">Metric Trends & Comparison</h1>
          <p className="text-sm text-text-muted mt-1">Track how your key health markers have changed over time.</p>
        </div>
      </div>

      {reports.length < 2 ? (
        <div className="text-center py-20 bg-bg-card rounded-2xl border border-bg-border border-dashed mt-6">
          <Activity className="w-10 h-10 text-text-muted mx-auto mb-4 opacity-50" />
          <p className="text-text-primary font-medium">Not enough data</p>
          <p className="text-sm text-text-muted mt-1">You need at least 2 processed reports to generate a trend comparison.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {trends.map(trend => (
            <MetricTrendChart key={trend.metricId} data={trend} />
          ))}
        </div>
      )}
    </div>
  )
}
