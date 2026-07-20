/**
 * PatientGridCardSupabase — patient card for grid view using Supabase types
 * Displays patient info with avatar, status, room, diagnosis, and live vitals
 */
import { useNavigate } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { cn, getInitials } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Patient, Vitals } from '@/types/supabase'

const AVATAR_PALETTES = [
  { bg:'#7C5CFC15', border:'#7C5CFC30', text:'#9B80FF' },
  { bg:'#10D9A415', border:'#10D9A430', text:'#10D9A4' },
  { bg:'#3B82F615', border:'#3B82F630', text:'#60A5FA' },
  { bg:'#F59E0B15', border:'#F59E0B30', text:'#FBBF24' },
  { bg:'#EF444415', border:'#EF444430', text:'#F87171' },
]

interface Props {
  patient: Patient
  vital?: Vitals
}

export function PatientGridCardSupabase({ patient, vital }: Props) {
  const navigate = useNavigate()
  const pal = AVATAR_PALETTES[patient.full_name.charCodeAt(0) % AVATAR_PALETTES.length]

  return (
    <div
      onClick={() => navigate('/patients/' + patient.id)}
      className={cn(
        'card-elevated p-5 cursor-pointer group',
        'hover:border-bg-border-light hover:-translate-y-1 transition-all duration-200'
      )}
    >
      {/* Row 1: Avatar + Name + Status */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-semibold"
            style={{
              background: pal.bg,
              border: `1px solid ${pal.border}`,
              color: pal.text
            }}
          >
            {getInitials(patient.full_name)}
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">{patient.full_name}</p>
          </div>
        </div>
        <StatusBadge status={patient.status} />
      </div>

      {/* Row 2: Room + Blood Type + Diagnosis */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        {patient.room_number && (
          <span className="text-2xs text-text-muted flex items-center gap-0.5 px-2 py-1 rounded-full bg-bg-elevated border border-bg-border">
            <MapPin size={9} />
            {patient.room_number}
          </span>
        )}
        {patient.blood_type && (
          <span className="text-2xs text-text-muted px-2 py-1 rounded-full bg-bg-elevated border border-bg-border">
            {patient.blood_type}
          </span>
        )}
        {patient.diagnosis && (
          <span className="text-2xs text-text-muted truncate max-w-[200px]">
            {patient.diagnosis}
          </span>
        )}
      </div>

      {/* Row 3: Live HR + SpO₂ */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4">
          {vital && (
            <>
              <div className="text-center">
                <p
                  className="text-xs font-mono font-medium"
                  style={{
                    color: vital.heart_rate > 100 ? '#EF4444' : vital.heart_rate < 60 ? '#F59E0B' : '#10D9A4'
                  }}
                >
                  {vital.heart_rate}
                </p>
                <p className="text-2xs text-text-muted">bpm</p>
              </div>
              <div className="text-center">
                <p
                  className="text-xs font-mono font-medium"
                  style={{
                    color: vital.spo2 < 90 ? '#EF4444' : vital.spo2 > 100 ? '#F59E0B' : '#10D9A4'
                  }}
                >
                  {vital.spo2}%
                </p>
                <p className="text-2xs text-text-muted">SpO₂</p>
              </div>
            </>
          )}
        </div>
        {patient.admission_date && (
          <div className="text-2xs text-text-muted text-right">
            Admitted {new Date(patient.admission_date).toLocaleDateString()}
          </div>
        )}
      </div>

      {/* Row 4: Status bar */}
      <div className="w-full h-1 rounded-none">
        <div
          className={cn(
            'h-full',
            patient.status === 'stable' ? 'bg-success' :
            patient.status === 'warning' ? 'bg-warning' :
            patient.status === 'critical' ? 'bg-danger animate-pulse' :
            'bg-text-muted'
          )}
        />
      </div>
    </div>
  )
}
