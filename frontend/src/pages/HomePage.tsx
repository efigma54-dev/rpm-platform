/* eslint-disable @typescript-eslint/no-unused-vars, no-console */
/**
 * HomePage v4 — World-class medical landing page
 * Ref: Mayo Clinic · One Medical · Boston Children's · Athenahealth · Zocdoc
 * Aesthetic: Clinical authority meets precision tech — dark, trustworthy, human
 * SACRED: VitalsBar() · MetricFloat() · Typewriter() — never modify
 */
import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity, Shield, Brain, Zap, ArrowRight,
  Heart, Droplets, Thermometer, Wind,
  Star, Github, Eye, Stethoscope,
  Microscope, Pill, Syringe, Cross,
  ChevronRight, CheckCircle2, Users, Phone, Calendar, Clock, Lock, Award,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import MedicalBackground from '@/components/MedicalBackground'
import PatientRecoveryMonitoring from '@/components/PatientRecoveryMonitoring'
import InteractiveHealthDashboard from '@/components/InteractiveHealthDashboard'
import Microinteractions from '@/components/Microinteractions'
import AccessibilityEnhancements from '@/components/AccessibilityEnhancements'

/* ─── Reusable hover hook ───────────────────────────────────── */
function useHover() {
  const [hovered, setHovered] = useState(false)
  const handlers = useMemo(() => ({
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false)
  }), [])
  return [hovered, handlers] as const
}

/* ─── scroll reveal ──────────────────────────────────────────────────*/
function useReveal(threshold = 0.12) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold })
    obs.observe(el); return () => obs.disconnect()
  }, [threshold])
  return { ref, visible }
}

/* ══════════════════════════════════════════════════
SACRED — DO NOT MODIFY THESE THREE FUNCTIONS
═══════════════════════════════════════════════════ */
function VitalsBar() {
  const [data, setData] = useState(() =>
    Array.from({ length: 40 }, () => Math.random() * 60 + 20))
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => [...prev.slice(1), Math.random() * 60 + 20])
    }, 120)
    return () => clearInterval(interval)
  }, [])
  return (
    <div className="flex items-end gap-[2px] h-10">
      {data.map((h, i) => (
        <div key={i} className="w-1 rounded-full transition-all duration-100"
          style={{
            height: `${h}%`,
            background: i === data.length - 1 ? '#10D9A4'
              : `rgba(124,92,252,${0.3 + (i / data.length) * 0.5})`,
          }} />
      ))}
    </div>
  )
}

const WORDS = ['10,000+ patients', 'real-time vitals', 'AI-powered alerts', 'zero downtime']
function Typewriter() {
  const [idx, setIdx] = useState(0)
  const [txt, setTxt] = useState('')
  const [del, setDel] = useState(false)

  const fullWord = useMemo(() => WORDS[idx % WORDS.length], [idx])

  const updateText = useCallback(() => {
    const delay = del ? 40 : txt.length === fullWord.length ? 1800 : 70

    if (!del && txt.length === fullWord.length) {
      setDel(true)
      return
    }
    if (del && txt.length === 0) {
      setIdx(i => i + 1)
      setDel(false)
      return
    }
    setTxt(del ? fullWord.slice(0, txt.length - 1) : fullWord.slice(0, txt.length + 1))
  }, [del, txt.length, fullWord])

  useEffect(() => {
    const t = setTimeout(updateText, del ? 40 : txt.length === fullWord.length ? 1800 : 70)
    return () => clearTimeout(t)
  }, [updateText, del, txt.length, fullWord])

  return <span style={{ color: '#9B80FF', display: 'inline-block', minWidth: '4ch' }}>{txt}<span style={{ opacity: 0.7, animation: 'blink 1s step-end infinite' }}>|</span></span>
}

function MetricFloat({ icon: Icon, val, label, color, className, delay = '0ms' }: {
  icon: typeof Heart; val: string; label: string; color: string; className?: string; delay?: string
}) {
  const [entered, setEntered] = useState(false)
  useEffect(() => { const t = setTimeout(() => setEntered(true), 600); return () => clearTimeout(t) }, [])
  return (
    <div className={cn('absolute flex items-center gap-2.5 px-3 py-2.5 rounded-xl', className)}
      style={{
        background: 'rgba(13,15,20,0.88)', border: `1px solid ${color}28`,
        backdropFilter: 'blur(16px)', boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04) inset`,
        opacity: entered ? 1 : 0, transform: entered ? 'translateY(0)' : 'translateY(12px)',
        transition: `opacity 0.5s ease-out ${delay}, transform 0.5s ease-out ${delay}`,
      }}>
      <div className="w-7 h-7 rounded-lg flex items-center justify-center"
        style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
        <Icon size={13} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 12, fontWeight: 700, color: '#F1F5F9', lineHeight: 1, fontFamily: "'Geist Mono',monospace" }}>{val}</p>
        <p style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>{label}</p>
      </div>
    </div>
  )
}
/* ══════════════════════════════════════════════════════════════════ */

/* ─── Animated stethoscope SVG ───────────────────────────────────── */
function StethoscopeSVG({ size = 120, opacity = 1 }: { size?: number; opacity?: number }) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 120 168" fill="none" style={{ opacity }}>
      {/* Earpieces */}
      <circle cx="30" cy="20" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="90" cy="20" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
      {/* Tubes */}
      <path d="M30 28 Q30 60 60 80 Q90 100 90 132" stroke="currentColor" strokeWidth="3" fill="none" />
      <path d="M90 28 Q90 60 60 80" stroke="currentColor" strokeWidth="3" fill="none" />
      {/* Stem */}
      <line x1="60" y1="80" x2="60" y2="120" stroke="currentColor" strokeWidth="4" />
      {/* Bell */}
      <circle cx="60" cy="140" r="20" stroke="currentColor" strokeWidth="2" fill="none" />
      {/* Membrane lines */}
      <line x1="50" y1="140" x2="70" y2="140" stroke="currentColor" strokeWidth="1" />
      <line x1="55" y1="135" x2="65" y2="135" stroke="currentColor" strokeWidth="1" />
      <line x1="55" y1="145" x2="65" y2="145" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

/* ─── ECG / heartbeat SVG ────────────────────────────────────────── */
function HeartbeatLine({ width = 400, color = '#7C5CFC', animated = false }: {
  width?: number; color?: string; animated?: boolean
}) {
  const points = `0,25 ${width * 0.1},25 ${width * 0.18},25 ${width * 0.22},8 ${width * 0.26},42 ${width * 0.3},4 ${width * 0.34},46 ${width * 0.38},25 ${width * 0.5},25 ${width * 0.56},25 ${width * 0.6},14 ${width * 0.64},36 ${width * 0.67},25 ${width},25`

  return (
    <svg width={width} height="50" viewBox={`0 0 ${width} 50`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="ecgFade" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="50%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke="url(#ecgFade)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={animated ? {
          strokeDasharray: width * 3,
          strokeDashoffset: width * 3,
          animation: 'ecgDraw 3s linear infinite',
        } : {}}
      />
      {animated && (
        <style>{`
          @keyframes ecgDraw {
            from { stroke-dashoffset: ${width * 3}; }
            to { stroke-dashoffset: 0; }
          }
        `}</style>
      )}
    </svg>
  )
}

/* ─── Doctor card (with photos) ───────────────────────────────────── */
const DOCTORS = [
  {
    name: 'Dr. Aisha Mehta',
    specialty: 'Cardiologist',
    exp: 14,
    reviews: 142,
    rating: 4.9,
    color: '#EF4444',
    bg: '#EF444415',
    border: '#EF444430',
    photo: '/images/doctors/aisha.png',
    league: 'Elite League'
  },
  {
    name: 'Dr. Rahul Nair',
    specialty: 'Neurologist',
    exp: 11,
    reviews: 98,
    rating: 4.8,
    color: '#7C5CFC',
    bg: '#7C5CFC15',
    border: '#7C5CFC30',
    photo: '/images/doctors/rahul.png',
    league: 'Elite League'
  },
  {
    name: 'Dr. Priya Sharma',
    specialty: 'Ophthalmologist',
    exp: 9,
    reviews: 87,
    rating: 4.7,
    color: '#3B82F6',
    bg: '#3B82F615',
    border: '#3B82F630',
    photo: '/images/doctors/priya.png',
    league: 'Elite League'
  },
  {
    name: 'Dr. James Okafor',
    specialty: 'Pulmonologist',
    exp: 16,
    reviews: 203,
    rating: 5.0,
    color: '#10D9A4',
    bg: '#10D9A415',
    border: '#10D9A430',
    photo: '/images/doctors/james.png',
    league: 'Elite League'
  },
]

function DoctorAvatar({ photo, color, size = 100 }: { photo?: string; color: string; size?: number }) {
  const [imgError, setImgError] = useState(false)

  if (photo && !imgError) {
    return (
      <div style={{ position: 'relative', width: size, height: size }}>
        <img
          src={photo}
          alt="Doctor"
          onError={() => setImgError(true)}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            objectFit: 'cover',
            objectPosition: 'center',
            border: `3px solid ${color}`,
            boxShadow: `0 0 20px ${color}20`
          }}
        />
        {/* Gradient overlay for better contrast */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '30%',
          background: `linear-gradient(to top, ${color}30, transparent)`,
          borderRadius: '0 0 50% 50%'
        }} />
      </div>
    )
  }

  // Fallback to SVG if no photo or on error
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      {/* Head */}
      <circle cx="40" cy="25" r="12" stroke={color} strokeWidth="2" fill="none" />
      {/* Body / lab coat */}
      <path d="M25 40 Q25 35 40 35 Q55 35 55 40 L55 65 Q55 70 50 70 L30 70 Q25 70 25 65 Z" stroke={color} strokeWidth="2" fill="none" />
      {/* Collar */}
      <path d="M35 35 L35 42 L40 45 L45 42 L45 35" stroke={color} strokeWidth="1.5" fill="none" />
      {/* Stethoscope on coat */}
      <circle cx="32" cy="50" r="3" stroke={color} strokeWidth="1.5" fill="none" />
      <path d="M32 53 Q32 58 40 58 Q48 58 48 53" stroke={color} strokeWidth="1.5" fill="none" />
    </svg>
  )
}

function DoctorCard({ doc, delay }: { doc: typeof DOCTORS[0]; delay: number }) {
  const [hov, setHov] = useState(false)
  const [imgError, setImgError] = useState(false)
  const navigate = useNavigate()
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => {
        const doctorId = DOCTORS.findIndex(d => d.name === doc.name) + 1;
        navigate(`/doctor/${doctorId}`);
      }}
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: `1px solid ${hov ? doc.color + '40' : 'rgba(255,255,255,0.08)'}`,
        borderRadius: 24,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        textAlign: 'left',
        transform: hov ? 'translateY(-12px)' : 'translateY(0)',
        transition: 'all 0.5s cubic-bezier(0.2, 1, 0.3, 1)',
        cursor: 'pointer',
        animationDelay: `${delay}ms`,
        opacity: 0,
        animation: 'riseIn 0.8s ease-out forwards',
        boxShadow: hov ? `0 30px 60px -12px rgba(0,0,0,0.5), 0 18px 36px -18px ${doc.color}30` : '0 10px 30px -10px rgba(0,0,0,0.3)',
        backdropFilter: 'blur(12px)',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        minHeight: 440
      }}>

      {/* Image Section */}
      <div style={{
        position: 'relative',
        height: 260,
        overflow: 'hidden',
        background: '#131620',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {!imgError ? (
          <img
            src={doc.photo}
            alt={doc.name}
            onError={() => setImgError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              transform: hov ? 'scale(1.1)' : 'scale(1)',
              transition: 'transform 1.2s cubic-bezier(0.2, 1, 0.3, 1)',
              filter: hov ? 'grayscale(0)' : 'grayscale(0.2) contrast(1.1)',
            }}
          />
        ) : (
          <DoctorAvatar color={doc.color} size={120} />
        )}

        {/* League Badge */}
        <div style={{
          position: 'absolute',
          top: 16,
          left: 16,
          padding: '6px 12px',
          background: 'rgba(6, 6, 10, 0.6)',
          backdropFilter: 'blur(8px)',
          borderRadius: 100,
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          zIndex: 2
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: doc.color, boxShadow: `0 0 10px ${doc.color}` }} />
          <span style={{ fontSize: 10, fontWeight: 700, color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{doc.league}</span>
        </div>

        {/* Online Status */}
        <div style={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: '#10D9A4',
          boxShadow: '0 0 10px #10D9A4',
          zIndex: 2
        }} />

        {/* Gradient Overlay */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '60%',
          background: 'linear-gradient(to top, rgba(6, 6, 10, 0.8) 0%, transparent 100%)',
          zIndex: 1
        }} />
      </div>

      {/* Content Section */}
      <div style={{ padding: '24px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 16, position: 'relative', zIndex: 2 }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: '#F1F5F9', margin: 0, letterSpacing: '-0.02em' }}>{doc.name}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(245, 158, 11, 0.1)', padding: '2px 6px', borderRadius: 6, border: '1px solid rgba(245, 158, 11, 0.2)' }}>
              <span style={{ color: '#F59E0B', fontSize: 10 }}>★</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#F59E0B' }}>{doc.rating}</span>
            </div>
          </div>
          <p style={{ fontSize: 13, color: doc.color, fontWeight: 600, marginBottom: 8 }}>{doc.specialty}</p>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 10, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Experience</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#F1F5F9' }}>{doc.exp} Years</span>
            </div>
            <div style={{ width: 1, background: 'rgba(255,255,255,0.1)', height: 20, alignSelf: 'center' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 10, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reviews</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#F1F5F9' }}>{doc.reviews}</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              const doctorId = DOCTORS.findIndex(d => d.name === doc.name) + 1;
              navigate(`/book-appointment?doctor=${doctorId}`);
            }}
            style={{
              flex: 1,
              background: hov ? doc.color : 'transparent',
              border: `1px solid ${hov ? doc.color : 'rgba(255, 255, 255, 0.15)'}`,
              color: 'white',
              borderRadius: 12,
              padding: '10px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}>
            Book Session
          </button>
          <button style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            color: '#94A3B8'
          }}>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Interactive Shine Effect */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: hov ? '100%' : '-100%',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)',
        transition: hov ? 'left 0.8s ease' : 'none',
        pointerEvents: 'none',
        zIndex: 3
      }} />
    </div>
  )
}

/* ─── Specialty card ─────────────────────────────────────────────── */
const SPECIALTIES = [
  { icon: Heart, name: 'Cardiology', color: '#EF4444', desc: 'Heart & vascular', doctors: 8 },
  { icon: Brain, name: 'Neurology', color: '#7C5CFC', desc: 'Brain & nervous system', doctors: 6 },
  { icon: Wind, name: 'Pulmonology', color: '#10D9A4', desc: 'Lungs & respiratory', doctors: 5 },
  { icon: Eye, name: 'Ophthalmology', color: '#3B82F6', desc: 'Eye care & vision', doctors: 4 },
  { icon: Stethoscope, name: 'General', color: '#F59E0B', desc: 'Primary care', doctors: 12 },
  { icon: Shield, name: 'Emergency', color: '#EF4444', desc: '24/7 critical care', doctors: 10 },
  { icon: Microscope, name: 'Pathology', color: '#A855F7', desc: 'Lab & diagnostics', doctors: 7 },
  { icon: Syringe, name: 'Oncology', color: '#06B6D4', desc: 'Cancer care', doctors: 5 },
]

/* ─── Feature card ───────────────────────────────────────────────── */
function FeatureCard({ icon: Icon, title, desc, color, wide }: {
  icon: typeof Zap; title: string; desc: string; color: string; wide?: boolean
}) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        gridColumn: wide ? '1 / -1' : undefined,
        background: hov ? `${color}05` : 'rgba(255,255,255,0.025)',
        border: `1px solid ${hov ? color + '25' : 'rgba(255,255,255,0.06)'}`,
        borderRadius: 16,
        padding: wide ? '28px 32px' : '28px',
        display: wide ? 'flex' : 'block',
        alignItems: wide ? 'center' : undefined,
        gap: wide ? 48 : undefined,
        transform: hov ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'all 0.25s ease',
        cursor: 'default',
      }}>
      <div style={{ flexShrink: 0 }}>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: `${color}12`, border: `1px solid ${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: wide ? 0 : 20 }}>
          <Icon size={18} style={{ color }} />
        </div>
      </div>
      <div style={{ flex: wide ? '0 0 300px' : undefined }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: '#F1F5F9', marginBottom: 8 }}>{title}</p>
        <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.65 }}>{desc}</p>
      </div>
      {wide && <div style={{ flex: 1, height: 48 }} />}
    </div>
  )
}

/* ─── Scrolled navbar ────────────────────────────────────────────── */
function Navbar() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  return (
    <>
      {/* Trust banner */}
      <div style={{
        background: 'rgba(16,217,164,0.07)',
        borderBottom: '1px solid rgba(16,217,164,0.12)',
        height: 32, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '0 32px',
        fontSize: 11, color: '#64748B',
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 52,
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          ★ Rated #1 AI Patient Monitoring Platform 2025 by HealthTech India
        </span>
        <span>Mon–Sat: 8AM–8PM IST · Emergency: 24/7</span>
      </div>

      {/* Main navbar */}
      <nav role="navigation" style={{
        position: 'fixed', top: 32, left: 0, right: 0, zIndex: 50,
        height: 58, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '0 32px',
        background: scrolled ? 'rgba(6,6,10,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(24px) saturate(180%)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.055)' : '1px solid transparent',
        transition: 'all 0.4s cubic-bezier(0.4,0,0.2,1)',
      }}>

        {/* Logo */}
        <div
          onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
        >
          <div style={{ position: 'relative', width: 34, height: 34 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 11, background: '#7C5CFC', filter: 'blur(7px)', opacity: 0.55 }} />
            <div style={{ position: 'relative', width: 34, height: 34, borderRadius: 11, background: 'linear-gradient(135deg,#7C5CFC,#5A3ED9)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)' }}>
              <Activity size={17} color="white" />
            </div>
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: '#F1F5F9', letterSpacing: '-0.03em' }}>MediPulse</span>
        </div>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: 28, fontSize: 14 }}>
          {[
            { label: 'Specialties', href: 'specialties' },
            { label: 'For Patients', href: 'how-it-works' },
            { label: 'For Providers', href: 'features' },
            { label: 'About Us', href: 'testimonials' },
          ].map(({ label, href }) => (
            <a
              key={label}
              href={`#${href}`}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(href);
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              style={{ color: '#94A3B8', textDecoration: 'none', fontWeight: 500, transition: 'color 0.18s', cursor: 'pointer' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#F1F5F9')}
              onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
            >
              {label}
            </a>
          ))}
        </div>

        {/* Right side CTAs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Emergency */}
          <a
            href="tel:+919876543210"
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 700, color: '#EF4444', textDecoration: 'none' }}
          >
            <Phone size={13} /> Emergency: +91 98765 43210
          </a>

          {/* Sign in */}
          <button
            type="button"
            onClick={() => navigate('/login')}
            style={{
              background: 'none', border: 'none', color: '#94A3B8',
              fontSize: 13, cursor: 'pointer', padding: '5px 8px',
              borderRadius: 7, fontFamily: 'inherit',
              transition: 'color 0.18s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#F1F5F9')}
            onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
          >
            Sign in
          </button>

          {/* Book Appointment */}
          <button
            type="button"
            onClick={() => navigate('/login')}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: '#7C5CFC', border: 'none', color: 'white',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
              padding: '9px 18px', borderRadius: 11, fontFamily: 'inherit',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#8B6BFF'
              e.currentTarget.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.18), 0 0 22px rgba(124,92,252,0.38)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = '#7C5CFC'
              e.currentTarget.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.18)'
            }}
          >
            <Calendar size={13} /> Book Appointment
          </button>
        </div>
      </nav>
    </>
  )
}

const LOGOS = ['Toronto Health Network', 'Apollo Hospitals', 'Max Healthcare', 'Fortis', 'AIIMS Delhi', 'Manipal Group', 'Medanta', 'Narayana Health', 'Aster DM', 'Kokilaben Hospital']

/* ─── MAIN PAGE ──────────────────────────────────────────────────── */
export default function HomePage() {
  const navigate = useNavigate()
  const { ref: docRef, visible: docV } = useReveal()
  const { ref: specRef, visible: specV } = useReveal()
  const { ref: featRef, visible: featV } = useReveal()
  const { ref: howRef, visible: howV } = useReveal()
  const { ref: testRef, visible: testV } = useReveal()
  const { ref: ctaRef, visible: ctaV } = useReveal()

  // Appointment form state
  const [apptSpecialty, setApptSpecialty] = useState('Cardiology')
  const [apptDate, setApptDate] = useState('')
  const [apptTime, setApptTime] = useState('Morning')

  // Next appointment countdown (cycles 8-25 min)
  const [nextAppt, setNextAppt] = useState(14)
  useEffect(() => {
    const interval = setInterval(() => setNextAppt(n => n <= 1 ? 23 : n - 1), 60000)
    return () => clearInterval(interval)
  }, [])

  // How it works tab
  const [howTab, setHowTab] = useState<'patients' | 'providers'>('patients')

  // Debug visibility
  useEffect(() => {
    console.log('HomePage visibility states:', { docV, specV, featV, howV, testV, ctaV });
  }, [docV, specV, featV, howV, testV, ctaV]);

  const HOW_STEPS = {
    patients: [
      { n: '01', title: 'Create your profile', desc: 'Share your medical history, conditions, and monitoring preferences securely.' },
      { n: '02', title: 'Connect your devices', desc: 'Sync wearables or enter vitals manually — works with any device.' },
      { n: '03', title: 'Get monitored 24/7', desc: 'AI watches for changes and alerts your doctor before you feel symptoms.' },
    ],
    providers: [
      { n: '01', title: 'Onboard your patients', desc: 'Import or invite patients in minutes. Bulk upload via CSV supported.' },
      { n: '02', title: 'AI monitors vitals', desc: 'Groq Llama 3 analyses 6 vital streams simultaneously, 24/7.' },
      { n: '03', title: 'Act before crisis', desc: 'Receive prioritised alerts with AI context 6 hours before threshold breach.' },
    ],
  }

  return (
    <div style={{ minHeight: '100vh', background: '#06060A', color: '#F1F5F9', fontFamily: "'DM Sans','Geist',sans-serif", overflowX: 'hidden', position: 'relative' }}>
      <AccessibilityEnhancements />
      <MedicalBackground />
      <Microinteractions />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=Geist+Mono:wght@400;500&display=swap');
        @keyframes marquee    { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes riseIn     { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes blink      { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes ecgDraw    { from{stroke-dashoffset:1200} to{stroke-dashoffset:0} }
        @keyframes scanline   { from{transform:translateY(-100%)} to{transform:translateY(100vh)} }
        @keyframes pulsering  { 0%{transform:scale(1);opacity:0.5} 100%{transform:scale(2.2);opacity:0} }
        @keyframes beatHeart  { 0%,100%{transform:scale(1)} 25%{transform:scale(1.15)} 50%{transform:scale(1)} 75%{transform:scale(1.1)} }
        @keyframes rotateSlow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes slideIn    { from{transform:translateX(-100%)} to{transform:translateX(0)} }
        @keyframes pulse      { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes glowPulse  { 0%,100%{box-shadow:0 0 20px rgba(124,92,252,0.3)} 50%{box-shadow:0 0 40px rgba(124,92,252,0.6)} }
        @keyframes floatUp    { 0%{transform:translateY(0) opacity:0} 10%{opacity:1} 90%{opacity:1} 100%{transform:translateY(-100px) opacity:0} }
        @keyframes shimmer    { 0%{background-position:-1000px 0} 100%{background-position:1000px 0} }
        @keyframes bounce     { 0%,20%,53%,80%,100%{transform:translate3d(0,0,0)} 40%,43%{transform:translate3d(0,-30px,0)} 70%{transform:translate3d(0,-15px,0)} 90%{transform:translate3d(0,-4px,0)} }
        @keyframes rotate3d   { from{transform:perspective(400px) rotateY(0)} to{transform:perspective(400px) rotateY(360deg)} }
        @keyframes wave       { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-5px)} 75%{transform:translateX(5px)} }
        @keyframes heartbeat  { 0%{transform:scale(1)} 14%{transform:scale(1.3)} 28%{transform:scale(1)} 42%{transform:scale(1.3)} 70%{transform:scale(1)} }
        @keyframes floatA     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-20px)} }
        @keyframes floatB     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-15px)} }
        @keyframes floatC     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-25px)} }
        .marquee-wrap .marquee-inner { animation-play-state: running; }
        .hero-card { transform: perspective(1200px) rotateX(3deg) rotateY(-1.5deg) scale(0.97); transition: transform 0.6s cubic-bezier(0.4,0,0.2,1); }
        .hero-card:hover { transform: perspective(1200px) rotateX(0) rotateY(0) scale(1); }
        .float-a { animation: floatA 6s ease-in-out infinite; }
        .float-b { animation: floatB 8s ease-in-out infinite; }
        .float-c { animation: floatC 7s ease-in-out infinite 0.5s; }
        
        /* Responsive Design */
        @media (max-width: 1200px) {
          .responsive-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .responsive-hero { grid-template-columns: 1fr !important; gap: 40px !important; }
          .responsive-padding { padding: 80px 24px !important; }
        }
        
        @media (max-width: 768px) {
          .responsive-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
          .responsive-hero { padding: 60px 20px !important; }
          .responsive-section { padding: 60px 20px !important; }
          .responsive-text { font-size: clamp(20px, 8vw, 32px) !important; }
          .responsive-cards { grid-template-columns: 1fr !important; }
          .responsive-footer { grid-template-columns: 1fr !important; gap: 24px !important; }
          .hide-mobile { display: none !important; }
        }
        
        @media (max-width: 480px) {
          .responsive-hero { padding: 40px 16px !important; }
          .responsive-section { padding: 40px 16px !important; }
          .mobile-stack { flex-direction: column !important; }
          .mobile-full { width: 100% !important; }
          .mobile-center { text-align: center !important; }
        }
        
        /* Touch device optimizations */
        @media (hover: none) and (pointer: coarse) {
          .hover-effect { transition: none !important; }
          .hover-effect:hover { transform: none !important; }
        }
        
        /* High DPI displays */
        @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
          .high-dpi-border { border-width: 0.5px !important; }
        }
      `}</style>

      {/* SVG noise */}
      <svg style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: 0.03 }}>
        <filter id="n">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#n)" />
      </svg>

      <Navbar />

      {/* ── HERO ── */}
      <section id="main" tabIndex={-1} data-testid="hero-section" className="responsive-hero" style={{ position: 'relative', minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', gap: 60, maxWidth: 1200, margin: '0 auto', padding: '120px 32px 80px', zIndex: 1 }}>

        {/* Background depth glow */}
        <div style={{ position: 'absolute', top: '20%', left: '35%', width: 700, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,92,252,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,217,164,0.04) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Subtle grid */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.02, backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />

        {/* Scanline */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,rgba(124,92,252,0.2),transparent)', animation: 'scanline 6s linear infinite' }} />
        </div>

        {/* ─── LEFT: Text + booking ─── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28, animation: 'riseIn 0.7s ease-out forwards', opacity: 0 }}>
          {/* Badge row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11, color: '#64748B', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(124, 92, 252, 0.1)', border: '1px solid rgba(124, 92, 252, 0.2)', padding: '4px 10px', borderRadius: 100, color: '#7C5CFC' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#7C5CFC', boxShadow: '0 0 8px #7C5CFC' }} />
              <span>Medical League Elite</span>
            </div>
            <span style={{ color: 'rgba(255,255,255,0.15)' }}>·</span>
            <span>AI-Powered</span>
            <span style={{ color: 'rgba(255,255,255,0.15)' }}>·</span>
            <span>Live Monitoring</span>
          </div>

          {/* Headline */}
          <div style={{ position: 'relative' }}>
            <h1 style={{ fontSize: 'clamp(44px,5.5vw,76px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.0, margin: 0, color: '#F1F5F9' }}>
              Healthcare<br />monitoring<br />
              <span style={{ background: 'linear-gradient(135deg,#ffffff 30%,#D4CEFF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', display: 'inline-block' }}>
                built for the<br />future
              </span>
            </h1>
          </div>

          {/* Subtext */}
          <p style={{ fontSize: 17, color: '#94A3B8', lineHeight: 1.65, fontWeight: 400, maxWidth: 440, margin: 0 }}>
            Track <Typewriter /> with AI-powered alerts that predict deterioration{' '}
            <span style={{ color: '#10D9A4', fontWeight: 600 }}>6 hours earlier</span> than traditional systems.
          </p>

          {/* Appointment booking widget */}
          <div style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: 20, maxWidth: 460 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 12 }}>
              {[
                { label: 'Specialty', icon: Stethoscope, value: apptSpecialty, options: ['Cardiology', 'Neurology', 'Ophthalmology', 'General', 'Pulmonology', 'Oncology'], onChange: setApptSpecialty },
              ].map(({ label, icon: Icon, value, options, onChange }) => (
                <div key={label} style={{ gridColumn: '1 / 2' }}>
                  <label style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 5 }}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <Icon size={12} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
                    <select value={value} onChange={e => onChange(e.target.value)}
                      style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, padding: '8px 8px 8px 26px', fontSize: 12, color: '#F1F5F9', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                      {options.map(o => <option key={o} value={o} style={{ background: '#181C28' }}>{o}</option>)}
                    </select>
                  </div>
                </div>
              ))}
              <div>
                <label style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 5 }}>Date</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={12} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#64748B', zIndex: 1, pointerEvents: 'none' }} />
                  <input type="date" value={apptDate} onChange={e => setApptDate(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, padding: '8px 8px 8px 26px', fontSize: 12, color: '#F1F5F9', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 5 }}>Time</label>
                <div style={{ position: 'relative' }}>
                  <Clock size={12} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
                  <select value={apptTime} onChange={e => setApptTime(e.target.value)}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, padding: '8px 8px 8px 26px', fontSize: 12, color: '#F1F5F9', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                    {['Morning', 'Afternoon', 'Evening'].map(o => <option key={o} value={o} style={{ background: '#181C28' }}>{o}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <button type="button" onClick={() => navigate('/login')}
              style={{ width: '100%', background: '#7C5CFC', border: 'none', color: 'white', borderRadius: 12, padding: '13px', fontSize: 14, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#8B6BFF'; e.currentTarget.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.15), 0 0 24px rgba(124,92,252,0.4)' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#7C5CFC'; e.currentTarget.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.15)' }}>
              Book Appointment →
            </button>
            <p style={{ textAlign: 'center', fontSize: 11, color: '#475569', marginTop: 8 }}>Or call: +91 98765 43210</p>
          </div>

          {/* Trust stats row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            {[
              ['10K+', '10K+ Patients'],
              ['99.9%', '99.9% Uptime'],
              ['87%', '87% AI Detection']
            ].map(([val, label], i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
                {i > 0 && <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.08)', margin: '0 20px' }} />}
                <div>
                  <p style={{ fontSize: 20, fontWeight: 800, color: '#F1F5F9', lineHeight: 1, fontFamily: "'Geist Mono',monospace" }}>{val}</p>
                  <p style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { icon: Shield, text: 'HIPAA Compliant' },
              { icon: Award, text: 'ISO 27001' },
              { icon: Star, text: 'NABH Accredited' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748B', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 100, padding: '5px 10px' }}>
                <Icon size={11} style={{ color: '#10D9A4' }} /> {text}
              </div>
            ))}
          </div>
        </div>

        {/* ─── RIGHT: Hero card + floats ─── */}
        <div style={{ position: 'relative', animation: 'riseIn 0.7s ease-out 150ms forwards', opacity: 0 }}>
          {/* Live indicator */}
          <div style={{ position: 'absolute', top: -16, right: -8, zIndex: 2, display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(16,217,164,0.1)', border: '1px solid rgba(16,217,164,0.2)', borderRadius: 100, padding: '4px 10px', fontSize: 11, color: '#10D9A4', fontWeight: 600 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10D9A4', boxShadow: '0 0 8px #10D9A4', animation: 'beatHeart 1.5s ease-in-out infinite' }} />
            LIVE
          </div>

          {/* Interactive AI Health Dashboard */}
          <InteractiveHealthDashboard />

          {/* Floating metric cards */}
          <div className="float-a" style={{ position: 'absolute', top: -20, right: -64 }}>
            <MetricFloat icon={Brain} val="87% Detection" label="Early alert rate" color="#7C5CFC" delay="200ms" />
          </div>
          <div className="float-b" style={{ position: 'absolute', bottom: -20, left: -56 }}>
            <MetricFloat icon={Shield} val="99.9% Uptime" label="System reliability" color="#10D9A4" delay="400ms" />
          </div>
          <div className="float-c" style={{ position: 'absolute', top: '45%', right: -72, transform: 'translateY(-50%)' }}>
            <MetricFloat icon={Zap} val="< 200ms" label="Alert latency" color="#F59E0B" delay="300ms" />
          </div>

          {/* Doctor avatar strip */}
          <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
            <div style={{ display: 'flex' }}>
              {DOCTORS.map((d, i) => (
                <div key={d.name} style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: d.bg,
                  border: '2px solid #06060A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginLeft: i > 0 ? (-8) : 0,
                  zIndex: (4 - i)
                }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: d.color }}>
                    {d.name.split(' ')[1][0]}{d.name.split(' ')[2]?.[0] ?? ''}
                  </span>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 11, color: '#64748B' }}>Trusted by our specialists</p>
            <span style={{ fontSize: 11, color: '#7C5CFC', fontWeight: 600 }}>+200 specialists</span>
          </div>
        </div>

        {/* Scroll cue */}
        <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: 'rgba(255,255,255,0.2)', fontSize: 10 }}>
          <svg width="16" height="9" viewBox="0 0 16 9" fill="none"><path d="M1 1l7 7 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <svg width="16" height="9" viewBox="0 0 16 9" fill="none" style={{ opacity: 0.4, marginTop: -3 }}><path d="M1 1l7 7 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <span style={{ marginTop: 2 }}>Scroll to explore</span>
        </div>
      </section>

      {/* ── ECG DIVIDER ── */}
      <div style={{ padding: '0 48px', marginBottom: 8, position: 'relative', zIndex: 1 }}>
        <HeartbeatLine width={1200} color="#7C5CFC" />
      </div>

      {/* ── SOCIAL PROOF MARQUEE ── */}
      <section style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '22px 0', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
        <p style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16 }}>Trusted by 200+ healthcare institutions worldwide</p>
        <div className="marquee-wrap" style={{ overflow: 'hidden', maskImage: 'linear-gradient(90deg,transparent,black 8%,black 92%,transparent)', WebkitMaskImage: 'linear-gradient(90deg,transparent,black 8%,black 92%,transparent)' }}>
          <div className="marquee-inner" style={{ display: 'flex', gap: 80, width: 'max-content', animation: 'marquee 28s linear infinite' }}>
            {[...LOGOS, ...LOGOS].map((l, i) => <span key={i} style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.28)', whiteSpace: 'nowrap' }}>{l}</span>)}
          </div>
        </div>
      </section>

      {/* ── DOCTORS SECTION ── */}
      <section ref={docRef} id="about-us" style={{ maxWidth: 1200, margin: '0 auto', padding: '100px 32px', position: 'relative', zIndex: 1, opacity: docV ? 1 : 0, transform: docV ? 'translateY(0)' : 'translateY(32px)', transition: 'opacity 0.7s ease-out, transform 0.7s ease-out' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#7C5CFC', textTransform: 'uppercase', letterSpacing: '0.12em' }}>The Medical League</span>
          <h2 style={{ fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, letterSpacing: '-0.03em', margin: '12px 0 14px', color: '#F1F5F9' }}>
            Meet the Elite Specialists
          </h2>
          <p style={{ fontSize: 14, color: '#64748B', maxWidth: 460, margin: '0 auto' }}>
            Board-certified professionals selected for their expertise and commitment to advanced medical care.
          </p>
        </div>

        {/* Stethoscope decoration */}
        <div style={{ position: 'absolute', right: 20, top: 60, opacity: 0.06 }}>
          <StethoscopeSVG size={160} />
        </div>

        <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          {DOCTORS.map((doc, i) => <DoctorCard key={doc.name} doc={doc} delay={i * 80} />)}
        </div>
      </section>

      {/* ── PATIENT RECOVERY MONITORING ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px 100px', position: 'relative', zIndex: 1 }}>
        <PatientRecoveryMonitoring />
      </section>

      {/* ── MEDICAL LEAGUE STATS ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px 100px', position: 'relative', zIndex: 1 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 24,
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: 32,
          padding: '40px',
          backdropFilter: 'blur(20px)'
        }}>
          {[
            { label: 'Board Specialists', value: '150+', icon: Stethoscope, color: '#7C5CFC' },
            { label: 'Patient Recoveries', value: '12K+', icon: Heart, color: '#EF4444' },
            { label: 'Global Institutions', value: '200+', icon: Shield, color: '#10D9A4' },
            { label: 'Average Rating', value: '4.9/5', icon: Star, color: '#F59E0B' }
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: stat.color + '10',
                border: '1px solid ' + stat.color + '20',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: stat.color
              }}>
                <stat.icon size={22} />
              </div>
              <div>
                <h4 style={{ fontSize: 28, fontWeight: 900, color: '#F1F5F9', margin: 0, letterSpacing: '-0.02em' }}>{stat.value}</h4>
                <p style={{ fontSize: 13, color: '#64748B', margin: 0, fontWeight: 500 }}>{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SPECIALTIES ── */}
      <section ref={specRef} id="specialties" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px 100px', position: 'relative', zIndex: 1, opacity: specV ? 1 : 0, transform: specV ? 'translateY(0)' : 'translateY(32px)', transition: 'opacity 0.7s ease-out, transform 0.7s ease-out' }}>
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#7C5CFC', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Specialties</span>
          <h2 style={{ fontSize: 'clamp(26px,4vw,38px)', fontWeight: 800, letterSpacing: '-0.025em', margin: '12px 0 14px' }}>Find your specialist</h2>
        </div>

        {/* Next appointment counter */}
        <div style={{ textAlign: 'center', marginBottom: 36, fontSize: 13, color: '#64748B' }}>
          Next available appointment in:{' '}
          <span style={{ color: '#10D9A4', fontWeight: 700, fontFamily: "'Geist Mono',monospace", fontSize: 16 }}>{nextAppt} min</span>
        </div>

        <div className="responsive-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20 }}>
          {SPECIALTIES.map(({ icon: Icon, name, color, desc, doctors }) => {
            const [hov, hoverHandlers] = useHover()
            const [count, setCount] = useState(doctors)
            const navigate = useNavigate()

            const handleMouseEnter = useCallback(() => {
              hoverHandlers.onMouseEnter()
              // Simulate dynamic count increase
              setCount(prev => prev + Math.floor(Math.random() * 3))
            }, [hoverHandlers])

            const handleMouseLeave = useCallback(() => {
              hoverHandlers.onMouseLeave()
              setCount(doctors)
            }, [hoverHandlers])

            return (
              <div
                key={name}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={() => navigate('/login')}
                style={{
                  background: hov ? `linear-gradient(135deg, ${color}15, ${color}08)` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${hov ? color + '40' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: 16,
                  padding: '24px',
                  cursor: 'pointer',
                  transform: hov ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
                  transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: hov ? `0 20px 40px ${color}25, 0 0 20px ${color}15` : '0 10px 30px rgba(0,0,0,0.3)'
                }}
              >
                {/* Glow effect on hover */}
                {hov && (
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                    animation: 'slideIn 0.5s ease-out'
                  }} />
                )}

                {/* Icon with enhanced styling */}
                <div style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: hov ? `${color}25` : `${color}15`,
                  border: `2px solid ${hov ? color + '50' : color + '30'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease',
                  transform: hov ? 'scale(1.1)' : 'scale(1)'
                }}>
                  <Icon size={28} style={{ color, transition: 'all 0.3s ease' }} />
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <h3 style={{
                    fontSize: 16,
                    fontWeight: 700,
                    marginBottom: 6,
                    transition: 'color 0.3s ease',
                    color: hov ? color : '#F1F5F9'
                  }}>
                    {name}
                  </h3>
                  <p style={{
                    fontSize: 12,
                    color: '#94A3B8',
                    marginBottom: 8,
                    lineHeight: 1.4
                  }}>
                    {desc}
                  </p>

                  {/* Dynamic doctor count */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    background: hov ? `${color}15` : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${hov ? color + '30' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 600,
                    color: hov ? color : '#94A3B8',
                    transition: 'all 0.3s ease'
                  }}>
                    <span>{count}</span>
                    <span>{count === 1 ? 'doctor' : 'doctors'}</span>
                    {hov && <span style={{ marginLeft: 4 }}>→</span>}
                  </div>
                </div>

                {/* Status indicator */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  color: hov ? color : '#64748B',
                  fontWeight: 500,
                  transition: 'all 0.3s ease'
                }}>
                  <div style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: hov ? color : '#10D9A4',
                    animation: hov ? 'pulse 2s infinite' : 'none'
                  }} />
                  {hov ? 'Available now' : 'View details'}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section ref={howRef} id="how-it-works" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '100px 32px', position: 'relative', zIndex: 1, opacity: howV ? 1 : 0, transform: howV ? 'translateY(0)' : 'translateY(32px)', transition: 'opacity 0.7s ease-out, transform 0.7s ease-out' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#7C5CFC', textTransform: 'uppercase', letterSpacing: '0.12em' }}>How it works</span>
            <h2 style={{ fontSize: 'clamp(26px,4vw,38px)', fontWeight: 800, letterSpacing: '-0.025em', margin: '12px 0 24px' }}>Simple setup, powerful monitoring</h2>
            {/* Tab switcher */}
            <div style={{ display: 'inline-flex', gap: 4, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 100, padding: 4 }}>
              {(['patients', 'providers'] as const).map(tab => (
                <button key={tab} onClick={() => setHowTab(tab)}
                  style={{ padding: '7px 20px', borderRadius: 100, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', background: howTab === tab ? '#7C5CFC' : 'transparent', color: howTab === tab ? 'white' : '#64748B', textTransform: 'capitalize' }}>
                  For {tab === 'patients' ? 'Patients' : 'Providers'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 0, alignItems: 'flex-start' }}>
            {HOW_STEPS[howTab].map(({ n, title, desc }, i) => (
              <div key={n} style={{ display: 'flex', flex: 1, alignItems: 'flex-start' }}>
                <div style={{ flex: 1, padding: '0 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: '#7C5CFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: 'white', fontFamily: "'Geist Mono',monospace", flexShrink: 0 }}>
                      {n}
                    </div>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#F1F5F9', marginBottom: 8 }}>{title}</h3>
                  <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.65 }}>{desc}</p>
                  <div style={{ marginTop: 20, height: 1, background: 'repeating-linear-gradient(90deg,rgba(124,92,252,0.2) 0,rgba(124,92,252,0.2) 4px,transparent 4px,transparent 10px)' }} />
                </div>
                {i < 2 && <div style={{ width: 1, height: 60, background: 'rgba(255,255,255,0.06)', marginTop: 18, flexShrink: 0 }} />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" ref={testRef} style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px 100px', position: 'relative', zIndex: 1, opacity: testV ? 1 : 0, transform: testV ? 'translateY(0)' : 'translateY(32px)', transition: 'opacity 0.8s ease-out, transform 0.8s ease-out' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#7C5CFC', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Patient Stories</span>
          <h2 style={{ fontSize: 'clamp(26px,4vw,38px)', fontWeight: 800, letterSpacing: '-0.025em', margin: '12px 0' }}>Real experiences from our community</h2>
        </div>

        {/* Enhanced Testimonials Carousel */}
        <div style={{ position: 'relative' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: 24,
            marginBottom: 32
          }}>
            {[
              {
                name: 'Raj Patel',
                role: 'Cardiac Monitoring Patient',
                hospital: 'Mount Sinai Hospital',
                duration: '8 months',
                photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face&auto=format',
                rating: 5,
                featured: true,
                quote: 'The AI caught my irregular heartbeat 3 days before I felt symptoms. Dr. Mehta called me immediately. MediPulse genuinely saved my life.',
                outcome: 'Early detection prevented cardiac event'
              },
              {
                name: 'Dr. Sarah Chen',
                role: 'Chief Medical Officer',
                hospital: 'Toronto Health Network',
                duration: '2 years',
                photo: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face&auto=format',
                rating: 5,
                featured: true,
                quote: 'The AI alerts have significantly improved our response times. We can now detect deteriorating conditions 6 hours earlier than before.',
                outcome: '40% reduction in emergency admissions'
              },
              {
                name: 'Priya Kumar',
                role: 'Remote ICU Patient',
                hospital: 'Max Healthcare',
                duration: '14 months',
                photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face&auto=format',
                rating: 5,
                featured: false,
                quote: 'As a patient in a rural area, MediPulse connects me to specialists in the city without leaving home. My BP is perfectly managed now.',
                outcome: 'Stable vitals for 6+ months'
              },
              {
                name: 'Michael Thompson',
                role: 'Post-Surgery Recovery',
                hospital: 'Apollo Hospitals',
                duration: '3 months',
                photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face&auto=format',
                rating: 5,
                featured: false,
                quote: 'After my surgery, the continuous monitoring gave me peace of mind. My recovery was faster than expected.',
                outcome: '30% faster recovery time'
              },
              {
                name: 'Emma Wilson',
                role: 'Chronic Care Management',
                hospital: 'Boston Medical Center',
                duration: '18 months',
                photo: 'https://images.unsplash.com/photo-1544001626-b9e1c4dc7765?w=100&h=100&fit=crop&crop=face&auto=format',
                rating: 5,
                featured: false,
                quote: 'Managing diabetes has never been easier. The AI predictions help me adjust my lifestyle before issues arise.',
                outcome: 'Improved HbA1c levels'
              },
              {
                name: 'Dr. James Okafor',
                role: 'Intensive Care Specialist',
                hospital: 'Lagos University Hospital',
                duration: '1 year',
                photo: 'https://images.unsplash.com/photo-1582750433444-99dbed4894c7?w=100&h=100&fit=crop&crop=face&auto=format',
                rating: 5,
                featured: true,
                quote: 'The remote monitoring capabilities have transformed our ICU. We can manage more patients effectively with better outcomes.',
                outcome: '50% increase in patient capacity'
              }
            ].map((testimonial, index) => (
              <div
                key={testimonial.name}
                style={{
                  position: 'relative',
                  background: testimonial.featured
                    ? 'linear-gradient(135deg, rgba(124,92,252,0.08), rgba(124,92,252,0.03))'
                    : 'rgba(255,255,255,0.03)',
                  border: testimonial.featured
                    ? '1px solid rgba(124,92,252,0.25)'
                    : '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 20,
                  padding: 28,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = testimonial.featured
                    ? '0 20px 40px rgba(124,92,252,0.2)'
                    : '0 20px 40px rgba(0,0,0,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Featured Badge */}
                {testimonial.featured && (
                  <div style={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    background: 'linear-gradient(135deg, #7C5CFC, #8B6BFF)',
                    borderRadius: 20,
                    padding: '4px 12px',
                    fontSize: 10,
                    fontWeight: 700,
                    color: 'white',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Featured Story
                  </div>
                )}

                {/* Quote Mark */}
                <div style={{
                  position: 'absolute',
                  top: 8,
                  left: 16,
                  fontSize: 60,
                  lineHeight: 1,
                  color: testimonial.featured ? 'rgba(124,92,252,0.15)' : 'rgba(255,255,255,0.05)',
                  fontFamily: 'Georgia,serif',
                  pointerEvents: 'none',
                  userSelect: 'none'
                }}>
                  "
                </div>

                {/* Profile Section */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                  <div style={{ position: 'relative' }}>
                    <img
                      src={testimonial.photo}
                      alt={testimonial.name}
                      crossOrigin="anonymous"
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: testimonial.featured ? '3px solid #7C5CFC' : '2px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
                      }}
                    />
                    {/* Online indicator */}
                    <div style={{
                      position: 'absolute',
                      bottom: 2,
                      right: 2,
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: '#10D9A4',
                      border: '2px solid #06060A',
                      boxShadow: '0 0 8px #10D9A4'
                    }} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#F1F5F9',
                      marginBottom: 2
                    }}>
                      {testimonial.name}
                    </h3>
                    <p style={{
                      fontSize: 12,
                      color: '#94A3B8',
                      marginBottom: 2
                    }}>
                      {testimonial.role}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 10, color: '#64748B' }}>
                        {testimonial.hospital}
                      </span>
                      <span style={{ fontSize: 10, color: '#64748B' }}>•</span>
                      <span style={{ fontSize: 10, color: '#7C5CFC', fontWeight: 600 }}>
                        {testimonial.duration}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rating */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <span key={i} style={{
                        color: '#F59E0B',
                        fontSize: 14,
                        textShadow: '0 0 8px rgba(245,158,11,0.3)'
                      }}>★</span>
                    ))}
                  </div>
                  <span style={{ fontSize: 12, color: '#64748B' }}>
                    {testimonial.rating}.0
                  </span>
                </div>

                {/* Quote */}
                <p style={{
                  fontSize: 14,
                  color: '#94A3B8',
                  lineHeight: 1.6,
                  marginBottom: 16,
                  fontStyle: 'italic',
                  borderLeft: testimonial.featured
                    ? '3px solid #7C5CFC'
                    : '2px solid rgba(255,255,255,0.2)',
                  paddingLeft: 16
                }}>
                  {testimonial.quote}
                </p>

                {/* Outcome */}
                <div style={{
                  background: testimonial.featured
                    ? 'rgba(124,92,252,0.1)'
                    : 'rgba(255,255,255,0.05)',
                  border: testimonial.featured
                    ? '1px solid rgba(124,92,252,0.2)'
                    : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: '12px 16px',
                  fontSize: 12,
                  color: testimonial.featured ? '#7C5CFC' : '#94A3B8',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <div style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: testimonial.featured ? '#7C5CFC' : '#10D9A4'
                  }} />
                  {testimonial.outcome}
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Navigation */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            marginTop: 24
          }}>
            {[1, 2, 3].map((page) => (
              <button
                key={page}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: page === 1 ? '#7C5CFC' : 'rgba(255,255,255,0.2)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (page !== 1) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (page !== 1) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                  }
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" ref={featRef} style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px 100px', position: 'relative', zIndex: 1, opacity: featV ? 1 : 0, transform: featV ? 'translateY(0)' : 'translateY(32px)', transition: 'opacity 0.7s ease-out, transform 0.7s ease-out' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#7C5CFC', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Platform Features</span>
          <h2 style={{ fontSize: 'clamp(26px,4vw,38px)', fontWeight: 800, letterSpacing: '-0.025em', margin: '12px 0 14px' }}>
            Everything you need to{' '}
            <span style={{ background: 'linear-gradient(135deg,#7C5CFC,#10D9A4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              save lives faster
            </span>
          </h2>
          <p style={{ fontSize: 14, color: '#64748B', maxWidth: 440, margin: '0 auto' }}>Built for ICUs, step-down units, and remote care — where every second counts.</p>
        </div>
        <div className="responsive-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 24 }}>
          {[
            {
              icon: Activity,
              title: "Real-time Vitals",
              desc: "Sub-second WebSocket updates for HR, SpO₂, BP, temp, and respiratory rate across every monitored bed.",
              color: "#7C5CFC",
              wide: true,
              stats: { value: "0.3s", label: "Update latency" },
              details: ["Live streaming from 10,000+ devices", "Automatic fallback to 4G/5G", "Edge computing for faster processing"],
              livePreview: "📊 Monitoring 1,247 patients live"
            },
            {
              icon: Brain,
              title: "AI Early Warning",
              desc: "Groq Llama 3 detects deteriorating patterns 6 hours before threshold alerts.",
              color: "#10D9A4",
              stats: { value: "6hrs", label: "Early detection" },
              details: ["Machine learning models trained on 1M+ cases", "Continuous model improvement", "Multi-parameter pattern recognition"],
              livePreview: "🤖 AI processing 156 predictions/hr"
            },
            {
              icon: Shield,
              title: "99.9% Uptime SLA",
              desc: "Multi-region redundancy on Supabase + Vercel edge. No single point of failure.",
              color: "#3B82F6",
              stats: { value: "99.9%", label: "Uptime guarantee" },
              details: ["Zero-downtime deployments", "Automatic failover", "24/7 monitoring team"],
              livePreview: "🛡️ All systems operational"
            },
            {
              icon: Zap,
              title: "< 200ms Alerts",
              desc: "Vital threshold breach to on-call notification in under 200ms, day or night.",
              color: "#F59E0B",
              stats: { value: "185ms", label: "Alert speed" },
              details: ["Multi-channel notifications", "Escalation protocols", "Custom alert thresholds"],
              livePreview: "⚡ 89 alerts sent today"
            },
            {
              icon: Users,
              title: "Role-based Access",
              desc: "Doctors, nurses, patients and admins each get a tailored, secure view.",
              color: "#EF4444",
              stats: { value: "4", label: "User roles" },
              details: ["Granular permissions", "SSO integration", "Audit trail for all actions"],
              livePreview: "👥 2,341 active users"
            },
            {
              icon: Lock,
              title: "HIPAA Compliant",
              desc: "End-to-end encrypted. Row-Level Security via Supabase. Full audit logging built-in.",
              color: "#A855F7",
              stats: { value: "256-bit", label: "Encryption" },
              details: ["SOC 2 Type II certified", "Regular security audits", "Data residency options"],
              livePreview: "🔒 100% secure transactions"
            }
          ].map((feature, index) => {
            const [expanded, setExpanded] = useState(false);
            const [hov, setHov] = useState(false);
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                onMouseEnter={() => setHov(true)}
                onMouseLeave={() => setHov(false)}
                onClick={() => setExpanded(!expanded)}
                style={{
                  background: expanded
                    ? `linear-gradient(135deg, ${feature.color}15, ${feature.color}08)`
                    : hov
                      ? `linear-gradient(135deg, ${feature.color}10, ${feature.color}05)`
                      : 'rgba(255,255,255,0.03)',
                  border: expanded
                    ? `1px solid ${feature.color}40`
                    : hov
                      ? `1px solid ${feature.color}30`
                      : '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 20,
                  padding: expanded ? '32px' : '24px',
                  cursor: 'pointer',
                  transition: 'all 0.4s cubic-bezier(0.4,0,0.2,1)',
                  transform: hov ? 'translateY(-8px)' : 'translateY(0)',
                  boxShadow: expanded
                    ? `0 25px 50px ${feature.color}25, 0 0 30px ${feature.color}15`
                    : hov
                      ? `0 20px 40px ${feature.color}20`
                      : '0 10px 30px rgba(0,0,0,0.2)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Animated background pattern */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: `
                    radial-gradient(circle at 20% 20%, ${feature.color}08 0%, transparent 50%),
                    radial-gradient(circle at 80% 80%, ${feature.color}05 0%, transparent 50%)
                  `,
                  opacity: hov ? 1 : 0.7,
                  transition: 'opacity 0.3s ease'
                }} />

                {/* Header with animated icon */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  marginBottom: 20,
                  position: 'relative',
                  zIndex: 1
                }}>
                  <div style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background: expanded
                      ? `${feature.color}25`
                      : hov
                        ? `${feature.color}20`
                        : `${feature.color}15`,
                    border: expanded
                      ? `2px solid ${feature.color}50`
                      : `2px solid ${feature.color}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    transform: hov ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0deg)'
                  }}>
                    <Icon
                      size={28}
                      style={{
                        color: feature.color,
                        transition: 'all 0.3s ease',
                        transform: hov ? 'scale(1.1)' : 'scale(1)'
                      }}
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: '#F1F5F9',
                      marginBottom: 4,
                      transition: 'color 0.3s ease'
                    }}>
                      {feature.title}
                    </h3>
                    <p style={{
                      fontSize: 13,
                      color: '#94A3B8',
                      lineHeight: 1.4
                    }}>
                      {feature.desc}
                    </p>
                  </div>

                  {/* Expand indicator */}
                  <div style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: expanded ? feature.color : 'rgba(255,255,255,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)'
                  }}>
                    <ChevronRight size={14} style={{ color: expanded ? 'white' : '#94A3B8' }} />
                  </div>
                </div>

                {/* Stats */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  background: expanded
                    ? `${feature.color}15`
                    : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${expanded ? feature.color + '30' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: 12,
                  marginBottom: 16,
                  position: 'relative',
                  zIndex: 1
                }}>
                  <div style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: feature.color,
                    fontFamily: "'Geist Mono', monospace"
                  }}>
                    {feature.stats.value}
                  </div>
                  <div style={{
                    fontSize: 11,
                    color: '#64748B',
                    fontWeight: 500
                  }}>
                    {feature.stats.label}
                  </div>
                </div>

                {/* Live Preview */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  background: 'rgba(16,217,164,0.1)',
                  border: '1px solid rgba(16,217,164,0.2)',
                  borderRadius: 20,
                  fontSize: 11,
                  color: '#10D9A4',
                  fontWeight: 600,
                  marginBottom: 16,
                  position: 'relative',
                  zIndex: 1
                }}>
                  <div style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#10D9A4',
                    animation: 'pulse 2s infinite'
                  }} />
                  {feature.livePreview}
                </div>

                {/* Expanded Details */}
                <div style={{
                  maxHeight: expanded ? '200px' : '0',
                  overflow: 'hidden',
                  transition: 'max-height 0.4s ease',
                  position: 'relative',
                  zIndex: 1
                }}>
                  <div style={{
                    paddingTop: 16,
                    borderTop: `1px solid ${feature.color}20`,
                    marginTop: 16
                  }}>
                    <h4 style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: feature.color,
                      marginBottom: 12,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Key Capabilities
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {feature.details.map((detail, i) => (
                        <div key={i} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 12,
                          color: '#94A3B8'
                        }}>
                          <div style={{
                            width: '4px',
                            height: '4px',
                            borderRadius: '50%',
                            background: feature.color
                          }} />
                          {detail}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hover glow effect */}
                {hov && (
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: `linear-gradient(90deg, transparent, ${feature.color}, transparent)`,
                    animation: 'slideIn 0.5s ease-out'
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section ref={ctaRef} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: 'radial-gradient(ellipse 80% 60% at 50% 100%, rgba(124,92,252,0.07), transparent)', padding: '100px 32px', position: 'relative', zIndex: 1, opacity: ctaV ? 1 : 0, transform: ctaV ? 'translateY(0)' : 'translateY(32px)', transition: 'opacity 0.7s ease-out, transform 0.7s ease-out' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 'clamp(34px,4.5vw,52px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 16, lineHeight: 1.1 }}>Ready to monitor smarter?</h2>
            <p style={{ color: '#64748B', fontSize: 15, lineHeight: 1.65, marginBottom: 32, maxWidth: 420 }}>Join thousands of healthcare providers who trust MediPulse for real-time patient monitoring and AI-powered early warnings.</p>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
              <button onClick={() => navigate('/signup')}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 12, background: '#7C5CFC', border: 'none', color: 'white', fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#8B6BFF' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#7C5CFC' }}>
                Start monitoring free <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/dashboard')}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#94A3B8', fontSize: 15, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.color = '#F1F5F9' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#94A3B8' }}>
                <Activity size={15} /> Live demo
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['HIPAA', 'ISO 27001', 'SOC 2', 'NABH'].map(cert => (
                <div key={cert} style={{ fontSize: 11, color: '#475569', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 100, padding: '4px 10px' }}>{cert}</div>
              ))}
            </div>
          </div>

          {/* Live stat card */}
          <div style={{ background: 'rgba(13,15,20,0.8)', border: '1px solid rgba(124,92,252,0.2)', borderRadius: 20, padding: '36px 32px', textAlign: 'center', boxShadow: '0 0 60px rgba(124,92,252,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, color: '#10D9A4', marginBottom: 20, fontWeight: 600 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10D9A4', animation: 'beatHeart 1.5s ease-in-out infinite' }} />
              Live now
            </div>
            <p style={{ fontSize: 52, fontWeight: 800, color: '#F1F5F9', lineHeight: 1, fontFamily: "'Geist Mono',monospace", letterSpacing: '-0.04em', marginBottom: 8 }}>10,247</p>
            <p style={{ fontSize: 14, color: '#64748B', marginBottom: 20 }}>patients actively monitored</p>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#10D9A4' }}>0 critical alerts missed</p>
              <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>in the past 30 days</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.05)',
        padding: '60px 32px 40px',
        zIndex: 1,
        position: 'relative',
        maxWidth: 1200,
        margin: '0 auto',
        background: 'linear-gradient(135deg, rgba(124,92,252,0.02) 0%, rgba(16,217,164,0.02) 100%)'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 40,
          marginBottom: 48
        }}>
          {/* Brand Section */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: '#7C5CFC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Activity size={16} color="white" />
              </div>
              <span style={{ fontWeight: 700, color: '#F1F5F9', fontSize: 18 }}>MediPulse</span>
            </div>
            <p style={{ color: '#94A3B8', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
              AI-powered patient monitoring platform saving lives through early detection and real-time healthcare analytics.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              {[
                { icon: '📧', label: 'Email', href: 'mailto:contact@medipulse.com' },
                { icon: '📱', label: 'Phone', href: 'tel:+1234567890' },
                { icon: '📍', label: 'Location', href: '#' }
              ].map((contact) => (
                <a
                  key={contact.label}
                  href={contact.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: '#64748B',
                    textDecoration: 'none',
                    fontSize: 12,
                    transition: 'color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#7C5CFC'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#64748B'}
                >
                  <span>{contact.icon}</span>
                  {contact.label}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#F1F5F9', marginBottom: 16 }}>
              Quick Links
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { name: 'Find Specialists', href: '/specialists' },
                { name: 'Book Appointment', href: '/book-appointment' },
                { name: 'Patient Portal', href: '/portal' },
                { name: 'Provider Dashboard', href: '/dashboard' },
                { name: 'API Documentation', href: '/docs' },
                { name: 'Pricing Plans', href: '/pricing' }
              ].map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  style={{
                    color: '#94A3B8',
                    textDecoration: 'none',
                    fontSize: 14,
                    transition: 'color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#F1F5F9'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                >
                  {link.name}
                </a>
              ))}
            </div>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#F1F5F9', marginBottom: 16 }}>
              Stay Updated
            </h3>
            <p style={{ color: '#94A3B8', fontSize: 14, marginBottom: 16 }}>
              Get the latest updates on healthcare AI and patient monitoring technology.
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input
                type="email"
                placeholder="Enter your email"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  fontSize: 14,
                  color: '#F1F5F9',
                  outline: 'none'
                }}
              />
              <button
                style={{
                  background: '#7C5CFC',
                  border: 'none',
                  borderRadius: 8,
                  padding: '10px 16px',
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'white',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#8B6BFF'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#7C5CFC'}
              >
                Subscribe
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#10D9A4',
                animation: 'pulse 2s infinite'
              }} />
              <span style={{ fontSize: 12, color: '#64748B' }}>
                2,847 healthcare professionals subscribed
              </span>
            </div>
          </div>

          {/* Social & Certifications */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#F1F5F9', marginBottom: 16 }}>
              Connect & Certifications
            </h3>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              {[
                { name: 'Twitter', icon: '𝕏', color: '#1DA1F2' },
                { name: 'LinkedIn', icon: 'in', color: '#0077B5' },
                { name: 'GitHub', icon: '⚡', color: '#181717' },
                { name: 'YouTube', icon: '▶', color: '#FF0000' }
              ].map((social) => (
                <button
                  key={social.name}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontSize: 16,
                    fontWeight: 'bold',
                    color: social.color
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `${social.color}20`;
                    e.currentTarget.style.borderColor = social.color;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {social.icon}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {[
                'HIPAA Compliant',
                'SOC 2 Type II',
                'ISO 27001',
                'GDPR Ready',
                'FDA Registered'
              ].map((cert) => (
                <div
                  key={cert}
                  style={{
                    background: 'rgba(16,217,164,0.1)',
                    border: '1px solid rgba(16,217,164,0.2)',
                    borderRadius: 20,
                    padding: '4px 12px',
                    fontSize: 10,
                    color: '#10D9A4',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  {cert}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 32,
          borderTop: '1px solid rgba(255,255,255,0.05)',
          flexWrap: 'wrap',
          gap: 20
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#64748B' }}>
            <Activity size={12} style={{ color: '#7C5CFC' }} />
            <span>© 2026 MediPulse. Built with ❤️ for healthcare professionals</span>
          </div>

          <div style={{ display: 'flex', gap: 20, fontSize: 12 }}>
            {['Privacy', 'Terms', 'Cookies', 'Docs', 'Status'].map((link) => (
              <a
                key={link}
                href="#"
                style={{
                  color: '#64748B',
                  textDecoration: 'none',
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#94A3B8'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#64748B'}
              >
                {link}
              </a>
            ))}
          </div>
        </div>

        {/* Live Status Indicator */}
        <div style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 12px',
          background: 'rgba(16,217,164,0.1)',
          border: '1px solid rgba(16,217,164,0.2)',
          borderRadius: 20,
          fontSize: 11,
          color: '#10D9A4',
          fontWeight: 600
        }}>
          <div style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#10D9A4',
            animation: 'pulse 2s infinite'
          }} />
          All Systems Operational
        </div>
      </footer>
    </div>
  )
}
