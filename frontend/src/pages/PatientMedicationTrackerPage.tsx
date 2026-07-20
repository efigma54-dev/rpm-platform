import { useState } from 'react'
import { Pill, CheckCircle, Clock, Search, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function PatientMedicationTrackerPage() {
  const [date, setDate] = useState('Today, 13 July')

  const schedule = [
    {
      timeOfDay: 'Morning',
      time: '08:00 AM',
      medications: [
        { id: 1, name: 'Vitamin D', dose: '1000 IU', status: 'Taken' },
        { id: 2, name: 'Lisinopril', dose: '10mg', status: 'Taken' },
      ]
    },
    {
      timeOfDay: 'Afternoon',
      time: '01:00 PM',
      medications: [
        { id: 3, name: 'Paracetamol', dose: '500mg', status: 'Pending' },
      ]
    },
    {
      timeOfDay: 'Night',
      time: '09:00 PM',
      medications: [
        { id: 4, name: 'Atorvastatin', dose: '20mg', status: 'Upcoming' },
        { id: 5, name: 'Amlodipine', dose: '5mg', status: 'Upcoming' },
      ]
    }
  ]

  const total = schedule.flatMap(s => s.medications).length
  const taken = schedule.flatMap(s => s.medications).filter(m => m.status === 'Taken').length
  const percentage = Math.round((taken / total) * 100)

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Medication Tracker</h1>
          <p className="text-sm text-text-muted mt-1">Track your daily doses and set reminders.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
            <input 
              type="text" 
              placeholder="Search meds..." 
              className="h-10 pl-9 pr-3 rounded-lg bg-bg-secondary border border-bg-border text-sm text-text-primary focus:outline-none focus:border-brand w-48"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar / Progress */}
        <div className="space-y-6">
          <div className="card-elevated p-6 text-center border-brand/20">
            <h2 className="text-sm font-semibold text-text-primary mb-6">Today's Progress</h2>
            
            <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" className="text-bg-secondary" />
                <circle 
                  cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" 
                  className="text-success transition-all duration-1000 ease-out" 
                  strokeDasharray="283" 
                  strokeDashoffset={283 - (283 * percentage) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-text-primary">{percentage}%</span>
                <span className="text-xs text-text-muted mt-1">Completed</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-bg-border text-sm text-text-secondary flex justify-center gap-6">
              <div className="text-center">
                <p className="font-bold text-text-primary">{taken}</p>
                <p className="text-xs">Taken</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-text-primary">{total - taken}</p>
                <p className="text-xs">Left</p>
              </div>
            </div>
          </div>

          <div className="card-elevated p-5">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Refill Reminders</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-warning/10 border border-warning/20 rounded-lg">
                <Info size={16} className="text-warning flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-warning">Lisinopril running low</p>
                  <p className="text-2xs text-warning/80 mt-1">You have 5 days of medication left. Request a refill soon.</p>
                  <button className="text-xs font-medium text-warning mt-2 hover:underline">Request Refill</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className="md:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-bg-border pb-3">
            <h2 className="text-lg font-bold text-text-primary">{date}</h2>
            <div className="flex gap-2">
              <button className="btn btn-outline btn-sm">Yesterday</button>
              <button className="btn btn-primary btn-sm">Tomorrow</button>
            </div>
          </div>

          <div className="space-y-6">
            {schedule.map((block, idx) => (
              <div key={idx}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 bg-bg-border" />
                  <span className="text-xs font-medium text-text-muted flex items-center gap-2">
                    <Clock size={14} /> {block.timeOfDay} • {block.time}
                  </span>
                  <div className="h-px flex-1 bg-bg-border" />
                </div>
                
                <div className="space-y-3">
                  {block.medications.map(med => (
                    <div 
                      key={med.id} 
                      className={cn(
                        "card p-4 flex items-center justify-between transition-all",
                        med.status === 'Taken' ? 'opacity-70 bg-bg-card/50' : 'hover:border-brand/30'
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border",
                          med.status === 'Taken' ? 'bg-success/10 border-success/20 text-success' : 'bg-bg-secondary border-bg-border text-text-secondary'
                        )}>
                          <Pill size={24} />
                        </div>
                        <div>
                          <h3 className={cn("text-sm font-bold", med.status === 'Taken' ? 'line-through text-text-muted' : 'text-text-primary')}>{med.name}</h3>
                          <p className="text-xs text-text-muted">{med.dose}</p>
                        </div>
                      </div>

                      <div>
                        {med.status === 'Taken' ? (
                          <div className="flex items-center gap-1.5 text-success text-xs font-medium bg-success/10 px-3 py-1.5 rounded-full">
                            <CheckCircle size={14} /> Taken
                          </div>
                        ) : med.status === 'Pending' ? (
                          <button className="btn btn-primary btn-sm rounded-full">Mark as Taken</button>
                        ) : (
                          <div className="text-xs text-text-muted">Reminder set</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}
