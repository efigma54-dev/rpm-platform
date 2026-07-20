import { useMemo } from 'react'
import {
  Heart, Droplets, Activity, Thermometer, Wind,
  Calendar, MapPin, User, Phone, Pill, Bot, FileText, CheckCircle, ShieldAlert
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useSupabaseData } from '@/hooks/useSupabaseData'
import { formatVital, getVitalStatus, cn } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/StatusBadge'

// Compact vital badge
function VBadge({ label, value, vitalKey, icon: Icon }: { label: string; value: number; vitalKey: string, icon?: any }) {
  const status = getVitalStatus(vitalKey, value)
  const colors = { normal: 'text-success', warning: 'text-warning', critical: 'text-danger' }
  return (
    <div className="card p-4 flex flex-col items-center justify-center text-center space-y-1 relative overflow-hidden group">
      {Icon && <Icon className="absolute -right-4 -bottom-4 w-16 h-16 text-text-muted/5 group-hover:text-brand/5 transition-all" />}
      <p className="text-2xs text-text-muted uppercase tracking-wider">{label}</p>
      <p className={cn('text-xl font-bold font-mono', colors[status])}>
        {formatVital(vitalKey, value)}
      </p>
      <div className={cn('text-2xs capitalize', colors[status])}>{status}</div>
    </div>
  )
}

export default function PatientPortalPage() {
  const user = useAuthStore((s) => s.user)
  const { patients, vitals } = useSupabaseData()

  // Match logged-in patient to data
  const patient = patients.find((p) => p.id === user?.id)
  const vital = vitals.find(v => v.patient_id === patient?.id)
  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() ?? 'U'

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-20">
      {/* ── Top Row: Welcome & Upcoming Appointment ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Welcome Card */}
        <div className="card-elevated p-6 md:col-span-2 relative overflow-hidden flex flex-col justify-between min-h-[160px] bg-gradient-to-br from-bg-card to-bg-card/50 border-brand/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand flex items-center justify-center flex-shrink-0 shadow-brand text-xl font-bold text-white relative z-10">
              {initials}
            </div>
            <div className="relative z-10">
              <p className="text-sm text-text-muted mb-1">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'},</p>
              <h1 className="text-2xl font-bold text-text-primary">{user?.full_name || 'Patient'}</h1>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {patient?.blood_type && (
                  <span className="badge bg-bg-elevated text-text-secondary border-bg-border">Blood Type: {patient.blood_type}</span>
                )}
                <span className="badge bg-success/10 text-success border-success/20">Health Score: 92/100</span>
              </div>
            </div>
          </div>
          <p className="text-sm text-text-secondary mt-4 max-w-xl relative z-10">
            Your health metrics are stable. You have an upcoming appointment in 2 days. Keep up the good work with your medications!
          </p>
        </div>

        {/* Upcoming Appointment */}
        <div className="card-elevated p-6 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Calendar size={16} className="text-brand" /> Upcoming
            </h2>
            <Link to="/portal/appointments" className="text-xs text-brand hover:underline">View all</Link>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <p className="text-sm font-medium text-text-primary">Dr. Sarah Chen</p>
            <p className="text-xs text-text-muted">Cardiology • Video Visit</p>
            <div className="mt-3 bg-bg-elevated rounded-lg p-3 border border-bg-border">
              <p className="text-xs font-semibold text-text-primary">Wed, 15 July 2026</p>
              <p className="text-xs text-text-secondary">10:00 AM</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Middle Row: Vitals & Medications ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Latest Vitals */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Activity size={16} className="text-brand" /> Latest Vitals
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <VBadge label="Heart Rate" value={vital?.heart_rate ?? 72} vitalKey="heart_rate" icon={Heart} />
            <VBadge label="SpO₂" value={vital?.spo2 ?? 98} vitalKey="spo2" icon={Droplets} />
            <VBadge label="Blood Press." value={vital?.systolic_bp ?? 120} vitalKey="systolic_bp" icon={Activity} />
            <VBadge label="Temperature" value={vital?.temperature ?? 98.6} vitalKey="temperature" icon={Thermometer} />
          </div>
        </div>

        {/* Today's Medications */}
        <div className="space-y-4 flex flex-col h-full">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Pill size={16} className="text-brand" /> Today's Meds
            </h2>
            <Link to="/portal/medications" className="text-xs text-brand hover:underline">Tracker</Link>
          </div>
          <div className="card-elevated p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full border-4 border-success flex items-center justify-center">
                  <span className="text-xs font-bold text-text-primary">75%</span>
                </div>
                <div className="text-xs text-text-muted">Taken today</div>
              </div>
            </div>
            
            <div className="space-y-3 mt-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-bg-primary border border-bg-border">
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-success" />
                  <div>
                    <p className="text-xs font-medium text-text-primary">Vitamin D</p>
                    <p className="text-2xs text-text-muted">Morning</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-bg-primary border border-bg-border">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border-2 border-text-muted" />
                  <div>
                    <p className="text-xs font-medium text-text-primary">Paracetamol</p>
                    <p className="text-2xs text-text-muted">Afternoon</p>
                  </div>
                </div>
                <button className="btn btn-sm btn-outline text-2xs py-1 h-6">Mark</button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ── Bottom Row: AI Summary & Emergency ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* AI Health Summary */}
        <div className="card-elevated p-5 bg-gradient-to-r from-bg-card to-brand/5 border-brand/20">
          <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-3">
            <Bot size={16} className="text-brand" /> AI Health Insights
          </h2>
          <div className="space-y-3">
            <div className="bg-bg-elevated p-3 rounded-lg border border-bg-border">
              <p className="text-sm text-text-secondary leading-relaxed">
                Your heart rate has stabilized over the past 48 hours. Based on your recent blood reports, your hemoglobin levels are normal. Keep tracking your daily activity and continue taking your prescribed medications.
              </p>
            </div>
            <Link to="/portal/assistant" className="btn btn-sm btn-outline w-full justify-center">Ask MediPulse AI</Link>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="card-elevated p-5 border-danger/30 bg-danger/5">
          <h2 className="text-sm font-semibold text-danger flex items-center gap-2 mb-3">
            <ShieldAlert size={16} /> Emergency Information
          </h2>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-danger/20 flex items-center justify-center text-danger">
              <Phone size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary">911</p>
              <p className="text-xs text-text-secondary">National Emergency</p>
            </div>
          </div>
          <div className="space-y-2 border-t border-danger/20 pt-3">
            <div className="flex justify-between text-xs">
              <span className="text-text-muted">Hospital Helpdesk</span>
              <span className="text-text-primary font-medium">+1 800-555-0199</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-text-muted">On-Call Physician</span>
              <span className="text-text-primary font-medium">+1 800-555-0100</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
