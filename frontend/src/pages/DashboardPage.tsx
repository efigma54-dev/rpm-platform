/**
 * DashboardPage — world-class post-login monitoring dashboard
 * Design refs: Linear, Vercel Dashboard, Stripe, Grafana Cloud, Raycast
 * Aesthetic: surgical command center — dense, precise, alive
 * Font: Geist Mono for data, Geist Sans for UI
 */
import { useState, useEffect, useRef } from 'react'
import {
  Heart, Droplets, Activity, Thermometer, Wind,
  AlertTriangle, XOctagon, Info, CheckCircle2,
  TrendingUp, TrendingDown, Minus,
  Users, Shield, Brain, Zap,
  ChevronRight, MoreHorizontal, RefreshCw,
  MapPin, Clock,
} from 'lucide-react'
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { useMockDashboard } from '@/hooks/useMockData'
import { cn, getVitalStatus, formatVital, getInitials, timeAgo } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { VitalTile, VitalKey, VITAL_CFG } from '@/components/dashboard/VitalTile'
import { KpiCard } from '@/components/dashboard/KpiCard'
import { AlertCard } from '@/components/alerts/AlertCard'
import type { Patient, VitalReading, Alert } from '@/types'

/* ─── fonts ─────────────────────────────────────────────────────── */
const FONT_STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap');
@keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
@keyframes rise { from{transform:translateY(6px);opacity:0} to{transform:translateY(0);opacity:1} }
.rise { animation: rise 0.35s ease-out forwards; }
.rise-1 { animation-delay: 40ms; opacity: 0; }
.rise-2 { animation-delay: 100ms; opacity: 0; }
.rise-3 { animation-delay: 160ms; opacity: 0; }
.rise-4 { animation-delay: 220ms; opacity: 0; }
.rise-5 { animation-delay: 280ms; opacity: 0; }
.pulse-dot::before { content:''; position:absolute; inset:0; border-radius:50%; background:currentColor; animation: ping 1.5s cubic-bezier(0,0,0.2,1) infinite; opacity:0.6; }
`


/* ─── Patient card in list ───────────────────────────────────────── */
const AVATAR_PALETTES = [
  { bg: '#7C5CFC15', border: '#7C5CFC30', text: '#9B80FF' },
  { bg: '#10D9A415', border: '#10D9A430', text: '#10D9A4' },
  { bg: '#3B82F615', border: '#3B82F630', text: '#60A5FA' },
  { bg: '#F59E0B15', border: '#F59E0B30', text: '#FBBF24' },
  { bg: '#EF444415', border: '#EF444430', text: '#F87171' },
]

const STATUS_BAR = {
  stable: 'bg-success',
  warning: 'bg-warning',
  critical: 'bg-danger',
  inactive: 'bg-text-muted',
}

function PatientCard({ patient, vital, selected, onSelect }: {
  patient: Patient; vital?: VitalReading; selected: boolean; onSelect: () => void
}) {
  const pal = AVATAR_PALETTES[patient.full_name.charCodeAt(0) % AVATAR_PALETTES.length]
  return (
    <button
      className={cn(
        'patient-card w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group relative',
        selected
          ? 'bg-brand-muted border border-brand/25'
          : 'hover:bg-bg-elevated border border-transparent hover:border-bg-border'
      )}
      onClick={onSelect}
    >
      {/* status stripe */}
      <div className={cn(
        'absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full transition-opacity',
        STATUS_BAR[patient.status],
        selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
      )} />

      {/* avatar */}
      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-semibold overflow-hidden relative"
        style={{ background: pal.bg, border: `1px solid ${pal.border}`, color: pal.text }}>
        {patient.photo ? (
          <img
            src={patient.photo}
            alt={patient.full_name}
            crossOrigin="anonymous"
            className="w-full h-full object-cover"
          />
        ) : getInitials(patient.full_name)}
      </div>

      {/* info */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          'text-xs font-medium truncate transition-colors',
          selected ? 'text-brand-light' : 'text-text-primary group-hover:text-text-primary'
        )}>
          {patient.full_name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {patient.room_number && (
            <span className="text-2xs text-text-muted flex items-center gap-0.5">
              <MapPin size={8} />{patient.room_number}
            </span>
          )}
          {vital && (
            <span className="text-2xs font-mono" style={{
              color: getVitalStatus('heart_rate', vital.heart_rate) === 'critical' ? '#EF4444'
                : getVitalStatus('heart_rate', vital.heart_rate) === 'warning' ? '#F59E0B' : '#10D9A4'
            }}>
              {vital.heart_rate} bpm
            </span>
          )}
        </div>
      </div>

      {/* status dot */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <div className={cn(
          'w-1.5 h-1.5 rounded-full',
          patient.status === 'critical' ? 'bg-danger animate-pulse'
            : patient.status === 'warning' ? 'bg-warning'
              : patient.status === 'stable' ? 'bg-success'
                : 'bg-text-muted'
        )} />
        <ChevronRight size={11} className={cn('text-text-muted transition-all', selected && 'text-brand-light')} />
      </div>
    </button>
  )
}


/* ─── 24-hour trend chart ────────────────────────────────────────── */
function TrendChart({ reading }: { reading: VitalReading }) {
  const hrData = Array.from({ length: 48 }, (_, i) => ({
    t: `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`,
    hr: Math.round(72 + Math.sin(i * 0.35) * 10 + Math.sin(i * 0.8) * 4 + (Math.random() - 0.5) * 3),
    spo: Math.round(97 + Math.sin(i * 0.2) * 1.5 + (Math.random() - 0.5) * 0.8),
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-bg-elevated border border-bg-border rounded-xl px-3 py-2 shadow-lg text-2xs">
        <p className="text-text-muted mb-1.5 font-mono">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-medium">
            {p.name}: <span className="font-mono">{p.value}</span>
          </p>
        ))}
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={hrData} margin={{ top: 5, right: 5, bottom: 0, left: -28 }}>
        <defs>
          <linearGradient id="ghr" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF4D6D" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#FF4D6D" stopOpacity={1} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1E2235" vertical={false} />
        <XAxis dataKey="t" tick={{ fill: '#64748B', fontSize: 9, fontFamily: 'Geist Mono' }}
          interval={7} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748B', fontSize: 9, fontFamily: 'Geist Mono' }}
          axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="hr" stroke="#FF4D6D" strokeWidth={1.5}
          dot={false} name="Heart Rate" isAnimationActive={false} />
        <Line type="monotone" dataKey="spo" stroke="#3B82F6" strokeWidth={1.5}
          dot={false} name="SpO₂" isAnimationActive={false} strokeDasharray="4 2" />
      </LineChart>
    </ResponsiveContainer>
  )
}


/* ─── MAIN DASHBOARD ─────────────────────────────────────────────── */
export default function DashboardPage() {
  const user = useAuthStore(s => s.user)
  const { patients, vitals, alerts: rawAlerts, stats } = useMockDashboard()
  const [selectedId, setSelectedId] = useState(patients[0]?.id ?? '')
  const [alertList, setAlertList] = useState(rawAlerts)
  const [activeTab, setActiveTab] = useState<'vitals' | 'trend'>('vitals')
  const [tick, setTick] = useState(0)
  const [error, setError] = useState<string | null>(null)

  // Mock network error for testing
  useEffect(() => {
    const checkNetwork = async () => {
      try {
        const response = await fetch('/api/health');
        if (!response.ok) throw new Error('Network error');
      } catch (err) {
        if (window.location.search.includes('mock-error')) {
          setError('Network error: Unable to connect to server');
        }
      }
    };
    checkNetwork();
  }, []);

  // Clock tick for "last updated" freshness
  useEffect(() => {
    const t = setInterval(() => setTick(v => v + 1), 10000)
    return () => clearInterval(t)
  }, [])

  const patient = patients.find(p => p.id === selectedId)
  const vital = vitals.find((v: VitalReading) => v.patient_id === selectedId)

  const ackAlert = (id: string) =>
    setAlertList(prev => prev.filter(a => a.id !== id))

  const critCount = patients.filter(p => p.status === 'critical').length
  const warnCount = patients.filter(p => p.status === 'warning').length

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="min-h-full" style={{ fontFamily: "'Geist', 'DM Sans', sans-serif" }}>
      <style>{FONT_STYLE}</style>

      <div className="px-4 md:px-6 mt-4">
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(124, 92, 252, 0.1)',
          border: '1px solid rgba(124, 92, 252, 0.2)',
          padding: '4px 12px',
          borderRadius: 100,
          color: '#7C5CFC',
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#7C5CFC', boxShadow: '0 0 8px #7C5CFC' }} />
          Medical League Elite Terminal
        </div>
      </div>

      {error && (
        <div className="error-message mb-6 bg-danger/10 border border-danger/20 p-4 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rise rise-1">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-danger flex-shrink-0" size={20} />
            <p className="text-sm text-text-primary font-medium">{error}</p>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="flex items-center gap-2 px-4 py-2 bg-danger/20 hover:bg-danger/30 text-danger rounded-lg text-xs font-semibold transition-colors"
          >
            <RefreshCw size={14} />
            Retry Connection
          </button>
        </div>
      )}

      {/* ── Page header ── */}
      <div className="flex items-center justify-between mb-6 rise rise-1">
        <div>
          <h1 className="text-xl font-semibold text-text-primary tracking-tight">
            {greeting}, {user?.full_name?.split(' ')[0] ?? 'Doctor'} 👋
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            {' · '}
            <span className="text-success font-medium">{patients.length} patients active</span>
            {critCount > 0 && <span className="text-danger font-medium ml-2">· {critCount} critical</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* live badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-success" />
            </span>
            <span className="text-2xs text-success font-medium">All systems live</span>
          </div>
          <button className="w-8 h-8 rounded-lg bg-bg-card border border-bg-border flex items-center justify-center
                             text-text-muted hover:text-text-primary hover:border-bg-border-light transition-all">
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* ── KPI row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={Users} label="Patients Monitored" value={10247} suffix="" delta="+142" deltaLabel="Across 3 hospital networks" color="#7C5CFC" delay="60ms" />
        <KpiCard icon={Shield} label="System Uptime" value={99} suffix=".9%" deltaLabel="Last incident: 47 days ago" color="#10D9A4" delay="110ms" />
        <KpiCard icon={Zap} label="Active Alerts" value={alertList.length} suffix="" deltaLabel={`${critCount} critical · ${warnCount} warning`} color={alertList.length > 0 ? '#EF4444' : '#10D9A4'} delay="160ms" />
        <KpiCard icon={Brain} label="AI Detection Rate" value={87} suffix="%" delta="+5%" deltaLabel="6h earlier than baseline" color="#F59E0B" delay="210ms" />
      </div>

      {/* ── Main 3-column grid ── */}
      <div className="grid grid-cols-12 gap-4 rise rise-3">

        {/* ── Col 1: Patient list ── */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
          <div className="bg-bg-card border border-bg-border rounded-2xl overflow-hidden">
            {/* header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-bg-border">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-text-primary">Patients</p>
                <span className="px-1.5 py-0.5 rounded-md bg-bg-elevated text-2xs text-text-muted font-mono">
                  {patients.length}
                </span>
              </div>
              <button aria-label="More options" className="w-6 h-6 rounded-md bg-bg-elevated flex items-center justify-center text-text-muted hover:text-text-primary transition-colors">
                <MoreHorizontal size={12} />
              </button>
            </div>

            {/* status summary bar */}
            <div className="flex h-1">
              <div className="bg-success transition-all" style={{ width: `${(stats.stable_patients / patients.length) * 100}%` }} />
              <div className="bg-warning transition-all" style={{ width: `${(stats.warning_patients / patients.length) * 100}%` }} />
              <div className="bg-danger transition-all" style={{ width: `${(stats.critical_patients / patients.length) * 100}%` }} />
            </div>

            {/* list */}
            <div className="p-2 space-y-0.5">
              {patients.map(p => (
                <PatientCard
                  key={p.id}
                  patient={p}
                  vital={vitals.find((v: VitalReading) => v.patient_id === p.id)}
                  selected={selectedId === p.id}
                  onSelect={() => setSelectedId(p.id || '')}
                />
              ))}
            </div>

            {/* legend */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-bg-border">
              {[
                { label: 'Stable', count: stats.stable_patients, color: 'text-success' },
                { label: 'Warning', count: stats.warning_patients, color: 'text-warning' },
                { label: 'Critical', count: stats.critical_patients, color: 'text-danger' },
              ].map(({ label, count, color }) => (
                <div key={label} className="text-center">
                  <p className={cn('text-sm font-bold leading-none', color)}>{count}</p>
                  <p className="text-2xs text-text-muted mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Col 2: Vitals detail ── */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-4">

          {/* Patient info bar */}
          {patient && (
            <div className="bg-bg-card border border-bg-border rounded-2xl px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold"
                  style={{
                    ...AVATAR_PALETTES[patient.full_name.charCodeAt(0) % AVATAR_PALETTES.length],
                    background: AVATAR_PALETTES[patient.full_name.charCodeAt(0) % AVATAR_PALETTES.length].bg,
                    border: `1px solid ${AVATAR_PALETTES[patient.full_name.charCodeAt(0) % AVATAR_PALETTES.length].border}`,
                    color: AVATAR_PALETTES[patient.full_name.charCodeAt(0) % AVATAR_PALETTES.length].text
                  }}>
                  {getInitials(patient.full_name)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">{patient.full_name}</p>
                  <p className="text-2xs text-text-muted mt-0.5">
                    {patient.room_number} · {patient.diagnosis} · {patient.blood_type}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className={cn(
                  'px-2.5 py-1 rounded-full text-2xs font-medium border',
                  patient.status === 'critical' ? 'bg-danger/10 text-danger border-danger/25'
                    : patient.status === 'warning' ? 'bg-warning/10 text-warning border-warning/25'
                      : 'bg-success/10 text-success border-success/25'
                )}>
                  {patient.status}
                </div>
              </div>
            </div>
          )}

          {/* Tab switcher */}
          <div className="flex items-center gap-1 p-1 bg-bg-card border border-bg-border rounded-xl self-start">
            {(['vitals', 'trend'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                  activeTab === tab
                    ? 'bg-bg-elevated text-text-primary shadow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                )}
              >
                {tab === 'vitals' ? 'Live Vitals' : '24h Trend'}
              </button>
            ))}
          </div>

          {/* Content */}
          {activeTab === 'vitals' && vital && (
            <div className="vitals-display grid grid-cols-2 md:grid-cols-3 gap-3">
              {(Object.keys(VITAL_CFG) as VitalKey[]).map(vk => (
                <VitalTile key={vk} vk={vk} reading={vital} />
              ))}
            </div>
          )}

          {activeTab === 'trend' && vital && (
            <div className="bg-bg-card border border-bg-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-semibold text-text-primary">24-Hour Vitals Trend</p>
                <div className="flex items-center gap-3 text-2xs text-text-muted">
                  <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded bg-[#FF4D6D] inline-block" /> Heart Rate</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded bg-[#3B82F6] border-dashed inline-block" /> SpO₂</span>
                </div>
              </div>
              <div className="h-56">
                <TrendChart reading={vital} />
              </div>
            </div>
          )}
        </div>

        {/* ── Col 3: Alerts ── */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
          <div className="bg-bg-card border border-bg-border rounded-2xl overflow-hidden flex flex-col">
            {/* header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-bg-border">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-text-primary">Active Alerts</p>
                {alertList.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-danger/15 text-danger text-2xs font-bold font-mono">
                    {alertList.length}
                  </span>
                )}
              </div>
              <button aria-label="More options" className="w-6 h-6 rounded-md bg-bg-elevated flex items-center justify-center text-text-muted hover:text-text-primary transition-colors">
                <MoreHorizontal size={12} />
              </button>
            </div>

            <div className="p-3 space-y-2 overflow-y-auto no-scrollbar" style={{ maxHeight: '420px' }}>
              {alertList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2">
                  <div className="w-9 h-9 rounded-xl bg-success/10 border border-success/20 flex items-center justify-center">
                    <CheckCircle2 size={16} className="text-success" />
                  </div>
                  <p className="text-xs text-text-muted">All clear</p>
                </div>
              ) : alertList.map(a => (
                <AlertCard key={a.id} alert={a} onAck={ackAlert} />
              ))}
            </div>

            {/* mini heatmap footer */}
            <div className="px-4 py-3 border-t border-bg-border">
              <p className="text-2xs text-text-muted mb-2">Alert activity (last 24h)</p>
              <div className="flex gap-1">
                {Array.from({ length: 24 }, (_, i) => {
                  const intensity = Math.random()
                  return (
                    <div key={i} className="flex-1 h-4 rounded-sm transition-colors"
                      style={{ background: intensity > 0.7 ? '#EF444460' : intensity > 0.4 ? '#F59E0B40' : '#1E2235' }} />
                  )
                })}
              </div>
            </div>
          </div>

          {/* System status card */}
          <div className="bg-bg-card border border-bg-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-text-primary">System Status</p>
            {[
              { label: 'WebSocket streams', ok: true },
              { label: 'Alert engine', ok: true },
              { label: 'AI service', ok: true },
              { label: 'Database sync', ok: true },
            ].map(({ label, ok }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs text-text-secondary">{label}</span>
                <div className="flex items-center gap-1.5">
                  <div className={cn('w-1.5 h-1.5 rounded-full', ok ? 'bg-success' : 'bg-danger animate-pulse')} />
                  <span className={cn('text-2xs font-medium', ok ? 'text-success' : 'text-danger')}>
                    {ok ? 'Operational' : 'Degraded'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
