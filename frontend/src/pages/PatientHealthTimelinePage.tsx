import { Calendar, Activity, Pill, Microscope, FileText, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function PatientHealthTimelinePage() {
  const timeline = [
    {
      year: '2026',
      events: [
        { id: 1, type: 'Appointment', title: 'Consultation with Dr. Sarah Chen', date: '15 July', icon: Calendar, color: 'bg-blue-500' },
        { id: 2, type: 'Blood Test', title: 'Comprehensive Metabolic Panel', date: '10 July', icon: Microscope, color: 'bg-purple-500' },
        { id: 3, type: 'MRI', title: 'Head & Neck Scan', date: '15 June', icon: Activity, color: 'bg-orange-500' },
        { id: 4, type: 'Prescription Updated', title: 'Added Lisinopril 10mg', date: '01 June', icon: Pill, color: 'bg-green-500' },
        { id: 5, type: 'Vaccination', title: 'COVID-19 Booster', date: '10 Jan', icon: FileText, color: 'bg-brand' },
      ]
    },
    {
      year: '2025',
      events: [
        { id: 6, type: 'Appointment', title: 'Annual Checkup', date: '12 Dec', icon: Calendar, color: 'bg-blue-500' },
        { id: 7, type: 'Blood Test', title: 'Lipid Panel', date: '10 Dec', icon: Microscope, color: 'bg-purple-500' },
      ]
    }
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-20">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Health Timeline</h1>
        <p className="text-sm text-text-muted mt-1">A chronological history of your medical events.</p>
      </div>

      <div className="card-elevated p-8">
        <div className="relative border-l-2 border-bg-border ml-3 md:ml-6 space-y-12">
          {timeline.map((group, groupIdx) => (
            <div key={group.year} className="relative">
              {/* Year marker */}
              <div className="absolute -left-[45px] md:-left-[57px] bg-bg-elevated text-text-primary font-bold px-3 py-1 rounded-full text-xs border border-bg-border shadow-sm">
                {group.year}
              </div>
              
              <div className="space-y-8 mt-8">
                {group.events.map((event, idx) => {
                  const Icon = event.icon
                  return (
                    <div key={event.id} className="relative group cursor-pointer">
                      {/* Node */}
                      <div className={cn(
                        "absolute -left-[20px] md:-left-[32px] w-8 h-8 rounded-full border-4 border-bg-card flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-110",
                        event.color
                      )}>
                        <Icon size={12} />
                      </div>
                      
                      {/* Content */}
                      <div className="ml-8 md:ml-12 card p-4 hover:border-brand/30 transition-colors flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold text-text-muted">{event.date}</span>
                            <span className="w-1 h-1 rounded-full bg-text-muted/30" />
                            <span className="text-xs font-medium text-brand">{event.type}</span>
                          </div>
                          <h3 className="text-sm font-bold text-text-primary">{event.title}</h3>
                        </div>
                        <ChevronRight className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" size={20} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
          
          {/* Timeline end */}
          <div className="relative h-10 flex items-end">
            <div className="absolute -left-[12px] md:-left-[24px] w-5 h-5 rounded-full bg-bg-border flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-text-muted" />
            </div>
            <span className="ml-8 md:ml-12 text-xs font-medium text-text-muted">End of timeline</span>
          </div>
        </div>
      </div>
    </div>
  )
}
