import { MedicalReport } from '@/types'
import { Activity, AlertTriangle, ShieldCheck, FileCheck2, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { AIFeedbackGuardrail } from './AIFeedbackGuardrail'

interface ReportAnalysisDashboardProps {
  report: MedicalReport
}

export function ReportAnalysisDashboard({ report }: ReportAnalysisDashboardProps) {
  const [expandedInsight, setExpandedInsight] = useState<number | null>(null)

  const abnormalCount = report.metrics?.filter(m => m.status === 'Abnormal').length || 0
  const normalCount = report.metrics?.filter(m => m.status === 'Normal').length || 0

  return (
    <div className="space-y-6">
      <AIFeedbackGuardrail />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-bg-card border border-bg-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-2">
            <Activity size={20} />
          </div>
          <p className="text-2xs text-text-muted uppercase tracking-wider font-semibold">Health Score</p>
          <p className="text-xl font-bold text-text-primary mt-1">{report.overallScore}/100</p>
        </div>

        <div className="bg-bg-card border border-bg-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center mb-2",
            report.riskLevel === 'Low' ? 'bg-success/10 text-success' :
            report.riskLevel === 'Moderate' ? 'bg-warning/10 text-warning' : 'bg-danger/10 text-danger'
          )}>
            <ShieldCheck size={20} />
          </div>
          <p className="text-2xs text-text-muted uppercase tracking-wider font-semibold">Risk Level</p>
          <p className={cn(
            "text-xl font-bold mt-1",
            report.riskLevel === 'Low' ? 'text-success' :
            report.riskLevel === 'Moderate' ? 'text-warning' : 'text-danger'
          )}>{report.riskLevel}</p>
        </div>

        <div className="bg-bg-card border border-bg-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-danger/10 text-danger flex items-center justify-center mb-2">
            <AlertTriangle size={20} />
          </div>
          <p className="text-2xs text-text-muted uppercase tracking-wider font-semibold">Abnormal</p>
          <p className="text-xl font-bold text-text-primary mt-1">{abnormalCount}</p>
        </div>

        <div className="bg-bg-card border border-bg-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center mb-2">
            <FileCheck2 size={20} />
          </div>
          <p className="text-2xs text-text-muted uppercase tracking-wider font-semibold">Normal</p>
          <p className="text-xl font-bold text-text-primary mt-1">{normalCount}</p>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-bg-card border border-bg-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-bg-border bg-bg-secondary/50">
          <h3 className="text-base font-bold text-text-primary">Key AI Insights</h3>
          <p className="text-xs text-text-muted mt-1">Categorized findings translated into plain English.</p>
        </div>
        <div className="divide-y divide-bg-border">
          {report.insights?.map((insight, idx) => (
            <div key={idx} className="p-5">
              <button 
                className="w-full flex items-center justify-between focus:outline-none group"
                onClick={() => setExpandedInsight(expandedInsight === idx ? null : idx)}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    insight.severity === 'Low' ? 'bg-success' :
                    insight.severity === 'Moderate' ? 'bg-warning' : 'bg-danger'
                  )} />
                  <h4 className="text-sm font-semibold text-text-primary group-hover:text-brand transition-colors">
                    {insight.category}
                  </h4>
                </div>
                {expandedInsight === idx ? (
                  <ChevronUp size={16} className="text-text-muted" />
                ) : (
                  <ChevronDown size={16} className="text-text-muted" />
                )}
              </button>
              
              {expandedInsight === idx && (
                <div className="mt-4 pl-5 space-y-2 border-l-2 border-bg-border ml-1 animate-in fade-in slide-in-from-top-2">
                  {insight.findings.map((f, i) => (
                    <p key={i} className="text-sm text-text-secondary">{f}</p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Metric Details */}
      <div className="bg-bg-card border border-bg-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-bg-border bg-bg-secondary/50">
          <h3 className="text-base font-bold text-text-primary">Detailed Metrics</h3>
        </div>
        <div className="p-0">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-bg-border bg-bg-elevated text-2xs uppercase tracking-wider text-text-muted">
                <th className="p-4 font-semibold">Biomarker</th>
                <th className="p-4 font-semibold">Value</th>
                <th className="p-4 font-semibold hidden sm:table-cell">Reference Range</th>
                <th className="p-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bg-border">
              {report.metrics?.map(metric => (
                <tr key={metric.id} className="hover:bg-bg-secondary/30 transition-colors">
                  <td className="p-4">
                    <p className="text-sm font-semibold text-text-primary">{metric.name}</p>
                    <p className="text-xs text-text-muted mt-0.5">{metric.description}</p>
                  </td>
                  <td className="p-4">
                    <span className="text-sm font-bold text-text-primary">{metric.value}</span>
                    <span className="text-xs text-text-muted ml-1">{metric.unit}</span>
                  </td>
                  <td className="p-4 hidden sm:table-cell text-xs text-text-muted">
                    {metric.referenceRange} {metric.unit}
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      "inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold",
                      metric.status === 'Normal' ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                    )}>
                      {metric.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
