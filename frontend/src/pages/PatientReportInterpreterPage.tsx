import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useMedicalReportStore } from '@/store/medicalReportStore'
import { useMedicalAIStore } from '@/store/medicalAIStore'
import { FileUploadZone } from '@/components/patient/interpreter/FileUploadZone'
import { ReportAnalysisDashboard } from '@/components/patient/interpreter/ReportAnalysisDashboard'
import { DoctorSummaryCard } from '@/components/patient/interpreter/DoctorSummaryCard'
import { Bot, Send, User as UserIcon, RefreshCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function PatientReportInterpreterPage() {
  const user = useAuthStore(s => s.user)
  const { 
    activeReport, 
    isUploading, 
    isAnalyzing, 
    uploadReport, 
    analyzeReport,
    setActiveReport 
  } = useMedicalReportStore()

  const { messages, isTyping, sendMessage, clearChat } = useMedicalAIStore()
  const [chatInput, setChatInput] = useState('')

  useEffect(() => {
    // Reset active report on unmount so next visit starts fresh
    return () => setActiveReport(null)
  }, [])

  const handleUpload = async (file: File) => {
    if (!user) return
    const newReportId = await uploadReport(file, user.id)
    if (newReportId) {
      await analyzeReport(newReportId)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || !activeReport) return
    const msg = chatInput.trim()
    setChatInput('')
    await sendMessage(activeReport.id, msg)
  }

  const activeMessages = activeReport ? (messages[activeReport.id] || []) : []

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Medical Report Interpreter</h1>
          <p className="text-sm text-text-muted mt-1">Upload your lab results or medical reports to get simple, AI-powered explanations.</p>
        </div>
        <div className="flex gap-2">
          {activeReport?.status === 'Completed' && (
            <button 
              onClick={() => {
                setActiveReport(null)
                if (activeReport) clearChat(activeReport.id)
              }}
              className="btn btn-outline flex items-center gap-2"
            >
              <RefreshCcw size={16} /> Analyze Another
            </button>
          )}
          <button 
            onClick={() => window.location.href = '/portal/report-history'}
            className="btn btn-primary"
          >
            View History
          </button>
        </div>
      </div>

      {!activeReport ? (
        <div className="max-w-2xl mx-auto mt-10">
          <FileUploadZone onUpload={handleUpload} isUploading={isUploading} />
        </div>
      ) : isAnalyzing ? (
        <div className="mt-10 space-y-8 animate-pulse max-w-4xl mx-auto">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto" />
            <h3 className="text-lg font-bold text-text-primary">Analyzing your report...</h3>
            <p className="text-sm text-text-muted">Extracting data, analyzing biomarkers, and generating plain-English insights.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-bg-elevated rounded-2xl" />)}
          </div>
          <div className="h-64 bg-bg-elevated rounded-2xl" />
        </div>
      ) : activeReport.status === 'Completed' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          
          {/* Main Dashboard - Takes up 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            <ReportAnalysisDashboard report={activeReport} />
            
            {activeReport.doctorSummary && (
              <DoctorSummaryCard summary={activeReport.doctorSummary} />
            )}
          </div>

          {/* AI Chat Sidebar - Takes up 1 column */}
          <div className="lg:col-span-1">
            <div className="bg-bg-card border border-bg-border rounded-2xl overflow-hidden shadow-sm flex flex-col h-[600px] lg:sticky lg:top-24">
              <div className="p-4 border-b border-bg-border bg-bg-secondary flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary">AI Assistant</h3>
                  <p className="text-2xs text-text-muted">Ask questions about this report</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-bg-primary/30">
                {activeMessages.length === 0 && (
                  <div className="text-center text-text-muted text-sm mt-10">
                    <Bot size={32} className="mx-auto mb-3 opacity-50" />
                    <p>Hello! I've analyzed your report.</p>
                    <p className="mt-1">Ask me to explain any term, summarize findings, or prepare questions for your doctor.</p>
                  </div>
                )}
                {activeMessages.map(msg => (
                  <div key={msg.id} className={cn("flex items-end gap-2", msg.role === 'user' ? "justify-end" : "justify-start")}>
                    {msg.role === 'assistant' && (
                      <div className="w-6 h-6 rounded-full bg-brand/10 text-brand flex items-center justify-center flex-shrink-0 mb-1">
                        <Bot size={12} />
                      </div>
                    )}
                    <div className={cn(
                      "px-3 py-2 rounded-2xl max-w-[80%] text-sm whitespace-pre-wrap",
                      msg.role === 'user' 
                        ? "bg-brand text-white rounded-br-sm" 
                        : "bg-bg-secondary border border-bg-border text-text-primary rounded-bl-sm"
                    )}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex items-end gap-2 justify-start">
                    <div className="w-6 h-6 rounded-full bg-brand/10 text-brand flex items-center justify-center flex-shrink-0 mb-1">
                      <Bot size={12} />
                    </div>
                    <div className="px-3 py-2 rounded-2xl bg-bg-secondary border border-bg-border text-text-muted rounded-bl-sm flex gap-1 items-center h-9">
                      <span className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-bg-secondary border-t border-bg-border">
                <form onSubmit={handleSendMessage} className="relative">
                  <input 
                    type="text" 
                    placeholder="Ask a question..." 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    disabled={isTyping}
                    className="w-full h-11 pl-4 pr-12 bg-bg-card border border-bg-border rounded-full text-sm focus:outline-none focus:border-brand transition-colors disabled:opacity-50"
                  />
                  <button 
                    type="submit"
                    disabled={isTyping || !chatInput.trim()}
                    className="absolute right-1 top-1 w-9 h-9 flex items-center justify-center rounded-full bg-brand text-white disabled:opacity-50 transition-opacity"
                  >
                    <Send size={16} className="ml-[-2px] mt-[1px]" />
                  </button>
                </form>
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className="text-center py-20 text-danger">Failed to process report.</div>
      )}
    </div>
  )
}
