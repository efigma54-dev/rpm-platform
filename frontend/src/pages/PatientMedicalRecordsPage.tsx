import { useState } from 'react'
import { FileText, Download, ExternalLink, Activity, Pill, Microscope, Search, Filter } from 'lucide-react'

export default function PatientMedicalRecordsPage() {
  const [filter, setFilter] = useState('All')

  const records = [
    { id: 1, title: 'CBC Blood Test Report', type: 'Blood Reports', date: '10 July 2026', doctor: 'Dr. Sarah Chen', icon: Microscope, color: 'text-blue-500' },
    { id: 2, title: 'Chest X-Ray', type: 'X-rays', date: '05 July 2026', doctor: 'Dr. Michael Roberts', icon: Activity, color: 'text-purple-500' },
    { id: 3, title: 'Prescription Update', type: 'Prescriptions', date: '01 July 2026', doctor: 'Dr. Sarah Chen', icon: Pill, color: 'text-green-500' },
    { id: 4, title: 'MRI Scan - Head', type: 'MRI', date: '15 June 2026', doctor: 'Dr. Emily Stone', icon: Activity, color: 'text-orange-500' },
    { id: 5, title: 'COVID-19 Booster', type: 'Vaccinations', date: '10 Jan 2026', doctor: 'Dr. John Doe', icon: FileText, color: 'text-brand' },
  ]

  const categories = ['All', 'Prescriptions', 'Blood Reports', 'X-rays', 'MRI', 'CT Scan', 'Vaccinations']

  const filteredRecords = filter === 'All' ? records : records.filter(r => r.type === filter)

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Medical Records</h1>
          <p className="text-sm text-text-muted mt-1">Access all your lab results, prescriptions, and imaging reports.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
            <input 
              type="text" 
              placeholder="Search records..." 
              className="h-10 pl-9 pr-3 rounded-lg bg-bg-secondary border border-bg-border text-sm text-text-primary focus:outline-none focus:border-brand w-48 sm:w-64"
            />
          </div>
          <button aria-label="Filter records" className="h-10 w-10 flex items-center justify-center rounded-lg bg-bg-secondary border border-bg-border text-text-muted hover:text-text-primary">
            <Filter size={16} />
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
              filter === c 
                ? 'bg-brand text-white border-brand shadow-brand' 
                : 'bg-bg-secondary text-text-secondary border-bg-border hover:border-text-muted'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
        {filteredRecords.map(record => {
          const Icon = record.icon
          return (
            <div key={record.id} className="card-elevated p-5 flex flex-col group hover:border-brand/30 transition-all cursor-pointer relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ExternalLink size={16} className="text-text-muted" />
              </div>
              <div className="flex items-start gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl bg-bg-secondary border border-bg-border flex items-center justify-center flex-shrink-0 ${record.color}`}>
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary line-clamp-1 pr-6">{record.title}</h3>
                  <p className="text-xs text-text-muted mt-0.5">{record.type}</p>
                </div>
              </div>
              
              <div className="mt-auto space-y-2 border-t border-bg-border pt-4">
                <div className="flex justify-between text-xs">
                  <span className="text-text-muted">Date</span>
                  <span className="text-text-primary font-medium">{record.date}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-text-muted">Ordered by</span>
                  <span className="text-text-primary font-medium">{record.doctor}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 flex gap-2 border-t border-bg-border">
                <button className="btn btn-primary btn-sm flex-1">View PDF</button>
                <button className="btn btn-outline btn-sm px-3" title="Download">
                  <Download size={16} />
                </button>
              </div>
            </div>
          )
        })}
      </div>
      
      {filteredRecords.length === 0 && (
        <div className="text-center py-20 bg-bg-card rounded-xl border border-bg-border border-dashed">
          <FileText className="w-10 h-10 text-text-muted mx-auto mb-4" />
          <p className="text-text-primary font-medium">No records found</p>
          <p className="text-sm text-text-muted mt-1">There are no {filter.toLowerCase()} available at this time.</p>
        </div>
      )}

    </div>
  )
}
