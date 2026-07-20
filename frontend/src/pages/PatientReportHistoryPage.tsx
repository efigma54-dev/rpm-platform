import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useMedicalReportStore } from '@/store/medicalReportStore'
import { FileText, Calendar, ShieldCheck, AlertTriangle, ArrowRight, Activity, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'

export default function PatientReportHistoryPage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const { reports, isLoading, fetchReports, setActiveReport } = useMedicalReportStore()

  useEffect(() => {
    if (user?.id) fetchReports(user.id)
  }, [user?.id])

  const handleView = (id: string) => {
    setActiveReport(id)
    navigate('/portal/report-interpreter')
  }

  const handleCompare = () => {
    navigate('/portal/report-comparison')
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Report History</h1>
          <p className="text-sm text-text-muted mt-1">Access all your previously uploaded medical reports.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleCompare}
            disabled={reports.length < 2}
            className="btn btn-outline disabled:opacity-50 flex items-center gap-2"
          >
            <Activity size={16} /> Compare Trends
          </button>
          <button 
            onClick={() => { setActiveReport(null); navigate('/portal/report-interpreter'); }}
            className="btn btn-primary"
          >
            Upload New
          </button>
        </div>
      </div>

      <div className="space-y-4 mt-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-bg-elevated rounded-2xl animate-pulse" />)}
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-20 bg-bg-card rounded-2xl border border-bg-border border-dashed">
            <FileText className="w-10 h-10 text-text-muted mx-auto mb-4 opacity-50" />
            <p className="text-text-primary font-medium">No reports uploaded yet</p>
            <p className="text-sm text-text-muted mt-1">Upload your first lab report to get started.</p>
          </div>
        ) : (
          reports.map(report => (
            <div key={report.id} className="card-elevated p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-brand/30 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center flex-shrink-0">
                  <FileText size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-text-primary">{report.fileName}</h3>
                  <div className="flex items-center gap-3 flex-wrap mt-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary bg-bg-secondary px-2 py-1 rounded-md">
                      <Calendar size={12} className="text-text-muted" /> 
                      {new Date(report.uploadDate).toLocaleDateString()}
                    </div>
                    {report.status === 'Processing' ? (
                      <div className="flex items-center gap-1.5 text-xs font-medium text-warning bg-warning/10 px-2 py-1 rounded-md">
                        <Clock size={12} /> Processing...
                      </div>
                    ) : (
                      <>
                        <div className={cn(
                          "flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md",
                          report.riskLevel === 'Low' ? 'bg-success/10 text-success' :
                          report.riskLevel === 'Moderate' ? 'bg-warning/10 text-warning' : 'bg-danger/10 text-danger'
                        )}>
                          {report.riskLevel === 'Low' ? <ShieldCheck size={12} /> : <AlertTriangle size={12} />}
                          Risk: {report.riskLevel}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary bg-bg-secondary px-2 py-1 rounded-md">
                          <Activity size={12} className="text-text-muted" /> Score: {report.overallScore}/100
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 sm:ml-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-bg-border sm:border-t-0">
                <button 
                  onClick={() => handleView(report.id)}
                  disabled={report.status === 'Processing'}
                  className="btn btn-outline btn-sm flex-1 sm:flex-none justify-center group-hover:bg-brand group-hover:text-white group-hover:border-brand transition-colors disabled:opacity-50"
                >
                  View Analysis <ArrowRight size={14} className="ml-1" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
