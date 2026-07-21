import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Heart, Activity, Thermometer, Wind, AlertCircle } from 'lucide-react'
import { useMockDashboard } from '@/hooks/useMockData'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatVital } from '@/lib/utils'
import { EmptyState } from '@/components/ui/EmptyState'

export default function PatientDetailPage() {
  const { id } = useParams()
  const { patients, vitals } = useMockDashboard()
  
  const patient = patients.find(p => p.id === id)
  const patientVitals = vitals.find(v => v.patient_id === id)

  if (!patient) {
    return (
      <div className="p-6">
        <Link to="/patients" className="flex items-center text-text-muted hover:text-text-primary mb-6 transition-colors w-fit">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Patients
        </Link>
        <EmptyState
          icon={AlertCircle}
          title="Patient Not Found"
          description={`No patient found with ID: ${id}`}
        />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <Link to="/patients" className="flex items-center text-text-muted hover:text-text-primary transition-colors w-fit">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Patients
      </Link>

      {/* Header */}
      <div className="card-elevated p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{patient.full_name}</h1>
          <div className="text-sm text-text-muted mt-1 space-x-4">
            <span>DOB: {patient.date_of_birth}</span>
            <span>Gender: {patient.gender}</span>
            <span>Blood: {patient.blood_type}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <StatusBadge status={patient.status} />
          <span className="text-sm text-text-muted">Room: {patient.room_number || 'N/A'}</span>
        </div>
      </div>

      {/* Diagnosis */}
      {patient.diagnosis && (
        <div className="card-base p-6">
          <h2 className="text-sm font-semibold text-text-muted mb-2 uppercase tracking-wider">Diagnosis</h2>
          <p className="text-text-primary">{patient.diagnosis}</p>
        </div>
      )}

      {/* Current Vitals */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-text-primary">Current Vitals</h2>
        {patientVitals ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <VitalCard 
              icon={Heart} 
              label="Heart Rate" 
              value={formatVital('heart_rate', patientVitals.heart_rate)} 
              unit="bpm" 
              color="text-rose-500" 
              bg="bg-rose-500/10" 
            />
            <VitalCard 
              icon={Activity} 
              label="SpO2" 
              value={formatVital('spo2', patientVitals.spo2)} 
              unit="%" 
              color="text-blue-500" 
              bg="bg-blue-500/10" 
            />
            <VitalCard 
              icon={Thermometer} 
              label="Temperature" 
              value={formatVital('temperature', patientVitals.temperature)} 
              unit="°C" 
              color="text-amber-500" 
              bg="bg-amber-500/10" 
            />
            <VitalCard 
              icon={Wind} 
              label="Resp. Rate" 
              value={formatVital('respiratory_rate', patientVitals.respiratory_rate)} 
              unit="breaths/min" 
              color="text-emerald-500" 
              bg="bg-emerald-500/10" 
            />
          </div>
        ) : (
          <p className="text-text-muted text-sm">No recent vitals recorded.</p>
        )}
      </div>
    </div>
  )
}

function VitalCard({ icon: Icon, label, value, unit, color, bg }: any) {
  return (
    <div className="card-base p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div>
        <div className="text-xs text-text-muted font-medium mb-1">{label}</div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-text-primary">{value}</span>
          <span className="text-xs text-text-muted">{unit}</span>
        </div>
      </div>
    </div>
  )
}
