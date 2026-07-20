/**
 * ProjectModal — portfolio showcase card matching the screenshots exactly
 * Dark themed modal with: hero image, tags, overview, KPI counters,
 * project details, tech stack, key outcomes, client feedback
 */
import { useEffect, useRef, useState } from 'react'
import {
  X, Users, Shield, Eye, Brain, CheckCircle,
  Star, ExternalLink, Github,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// ── animated counter ────────────────────────────────────────────────
function CountUp({ to, suffix = '', duration = 1600 }: { to: number; suffix?: string; duration?: number }) {
  const [val, setVal] = useState(0)
  const started = useRef(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (started.current) return
    started.current = true
    let start: number | null = null
    const tick = (ts: number) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setVal(Math.floor(ease * to))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [to, duration])

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>
}

// ── KPI stat block ──────────────────────────────────────────────────
function KpiCard({ icon: Icon, value, suffix, label, color }: {
  icon: typeof Users; value: number; suffix?: string; label: string; color: string
}) {
  return (
    <div className="flex-1 flex flex-col items-center gap-2 p-3 rounded-xl bg-bg-card border border-bg-border min-w-0">
      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}1A` }}>
        <Icon size={16} style={{ color }} />
      </div>
      <p className="text-lg font-bold text-text-primary leading-none">
        <CountUp to={value} suffix={suffix ?? ''} />
      </p>
      <p className="text-2xs text-text-muted text-center leading-tight">{label}</p>
    </div>
  )
}

// ── tech badge ──────────────────────────────────────────────────────
function TechBadge({ label, color }: { label: string; color?: string }) {
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-2xs font-medium border"
      style={{
        background: `${color ?? '#7C5CFC'}18`,
        color:       color ?? '#9B80FF',
        borderColor: `${color ?? '#7C5CFC'}35`,
      }}>
      {label}
    </span>
  )
}

// ── outcome row ─────────────────────────────────────────────────────
function Outcome({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="w-5 h-5 rounded-full bg-success/15 border border-success/25 flex items-center justify-center flex-shrink-0 mt-0.5">
        <CheckCircle size={11} className="text-success" />
      </div>
      <p className="text-xs text-text-secondary leading-relaxed">{text}</p>
    </div>
  )
}

// ── main modal ──────────────────────────────────────────────────────
interface Props {
  open: boolean
  onClose: () => void
  liveUrl?: string
  githubUrl?: string
}

export function ProjectModal({ open, onClose, liveUrl, githubUrl }: Props) {
  // close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog" aria-modal="true" aria-label="Remote Patient Monitoring project details"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className={cn(
        'relative w-full max-w-md bg-bg-secondary border border-bg-border rounded-2xl',
        'shadow-[0_24px_80px_rgba(0,0,0,0.6)] overflow-hidden',
        'animate-slide-in max-h-[92vh] flex flex-col'
      )}>

        {/* ── Hero image area ── */}
        <div className="relative h-40 bg-bg-card overflow-hidden flex-shrink-0">
          {/* Animated gradient bg */}
          <div className="absolute inset-0 bg-gradient-to-br from-brand/20 via-bg-card to-bg-primary" />
          <div className="absolute inset-0 bg-grid opacity-40" />

          {/* Simulated monitor UI */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex gap-3 items-end">
              {[40,65,50,80,55,72,60,85,50,70].map((h, i) => (
                <div
                  key={i}
                  className="w-2 rounded-sm bg-brand/60"
                  style={{ height: `${h * 0.4}px`, animationDelay: `${i * 100}ms` }}
                />
              ))}
            </div>
            <div className="absolute top-4 left-5">
              <div className="flex items-center gap-1.5">
                <span className="live-dot" />
                <span className="text-2xs text-success font-medium">LIVE MONITORING</span>
              </div>
            </div>
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-bg-elevated/80 backdrop-blur-sm
                       border border-bg-border flex items-center justify-center
                       text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all"
            aria-label="Close modal"
          >
            <X size={14} />
          </button>
        </div>

        {/* ── Scrollable content ── */}
        <div className="overflow-y-auto no-scrollbar flex-1">
          <div className="p-5 space-y-5">

            {/* Title + tags */}
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <h2 className="text-base font-bold text-text-primary leading-snug">
                  Remote Patient Monitoring
                </h2>
                <div className="flex gap-1.5 flex-shrink-0 mt-0.5">
                  {liveUrl && (
                    <a href={liveUrl} target="_blank" rel="noopener noreferrer"
                       className="w-7 h-7 rounded-lg bg-bg-elevated border border-bg-border flex items-center justify-center
                                  text-text-muted hover:text-brand-light hover:border-brand/40 transition-all">
                      <ExternalLink size={13} />
                    </a>
                  )}
                  {githubUrl && (
                    <a href={githubUrl} target="_blank" rel="noopener noreferrer"
                       className="w-7 h-7 rounded-lg bg-bg-elevated border border-bg-border flex items-center justify-center
                                  text-text-muted hover:text-text-primary hover:border-bg-border-light transition-all">
                      <Github size={13} />
                    </a>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="badge badge-brand">AI Powered</span>
                <span className="badge" style={{ background: '#10D9A41A', color: '#10D9A4', border: '1px solid #10D9A430' }}>Healthcare</span>
              </div>
            </div>

            {/* Project overview */}
            <div>
              <h3 className="text-xs font-semibold text-text-primary mb-2">Project Overview</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                A comprehensive remote patient monitoring platform that enables healthcare providers to
                track patient vitals in real-time, predict health deterioration, and provide timely
                interventions through AI-powered analytics. Fully compliant with healthcare regulations
                and designed for scalability.
              </p>
            </div>

            {/* KPI row */}
            <div>
              <h3 className="text-xs font-semibold text-text-primary mb-3">Key Results</h3>
              <div className="flex gap-2">
                <KpiCard icon={Users}  value={10} suffix="K+"  label="Patients Monitored"  color="#7C5CFC" />
                <KpiCard icon={Shield} value={99} suffix=".9%" label="System Uptime"       color="#10D9A4" />
                <KpiCard icon={Eye}    value={24} suffix="/7"  label="Monitoring Coverage" color="#3B82F6" />
                <KpiCard icon={Brain}  value={87} suffix="%"   label="Early Detection Rate" color="#F59E0B" />
              </div>
            </div>

            {/* Details + stack */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-xs font-semibold text-text-primary mb-2">Project Details</h3>
                <div className="space-y-1.5 text-xs">
                  {[
                    ['Timeline', 'Live since June 2024'],
                    ['Duration', '8 months'],
                    ['Team Size', '12 members'],
                    ['Complexity', 'Complex'],
                    ['Client Region', 'Canada'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <span className="text-text-muted w-20 flex-shrink-0">{k}:</span>
                      <span className="text-text-secondary">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-text-primary mb-2">Technology Stack</h3>
                <div className="flex flex-wrap gap-1.5">
                  <TechBadge label="React"       color="#61DAFB" />
                  <TechBadge label="Python"      color="#3B82F6" />
                  <TechBadge label="TensorFlow"  color="#FF6F00" />
                  <TechBadge label="PostgreSQL"  color="#336791" />
                  <TechBadge label="AWS"         color="#FF9900" />
                  <TechBadge label="WebRTC"      color="#10D9A4" />
                </div>
              </div>
            </div>

            {/* Key outcomes */}
            <div>
              <h3 className="text-xs font-semibold text-text-primary mb-3">Key Outcomes</h3>
              <div className="grid grid-cols-2 gap-2">
                <Outcome text="10K+ patients actively monitored" />
                <Outcome text="87% early detection rate" />
                <Outcome text="99.9% system uptime" />
                <Outcome text="6-hour earlier intervention capability" />
              </div>
            </div>

            {/* Client feedback */}
            <div>
              <h3 className="text-xs font-semibold text-text-primary mb-3">Client Feedback</h3>
              <div className="p-4 rounded-xl bg-bg-card border border-bg-border space-y-3">
                {/* Stars */}
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={13} className="text-warning fill-warning" />
                  ))}
                </div>
                {/* Quote */}
                <p className="text-xs text-text-secondary leading-relaxed italic">
                  "The AI alerts have significantly improved our response times. We can now detect
                  deteriorating conditions 6 hours earlier than before."
                </p>
                {/* Attribution */}
                <div className="flex items-center gap-2.5 pt-1 border-t border-bg-border">
                  <div className="w-7 h-7 rounded-full bg-brand-muted border border-brand/25 flex items-center justify-center flex-shrink-0">
                    <span className="text-2xs font-semibold text-brand-light">SC</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-text-primary">Dr. Sarah Chen</p>
                    <p className="text-2xs text-text-muted">Chief Medical Officer, Toronto Health Network</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
