/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * LoginPage — Clinical Control Room auth screen
 * Inspired by: One Medical, Athenahealth, Apple Health sign-in
 * Aesthetic: medical background, split panel, trust signals
 */
import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Activity, Eye, EyeOff, AlertCircle, Mail, Lock, ArrowLeft, Phone, User as UserIcon, Shield, CheckCircle, Stethoscope, Heart, Users, User as UserCircle } from 'lucide-react'
import { useAuthStore, DEMO_USERS } from '@/store/authStore'
import { authService, isValidPhoneNumber, formatPhoneNumber, isValidEmail, isValidPassword } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { AnimCount } from '@/components/dashboard/KpiCard'

const DEMO_ROLES = [
  { label: 'Doctor', email: 'doctor@medipulse.dev', color: '#7C5CFC', icon: Stethoscope },
  { label: 'Nurse', email: 'nurse@medipulse.dev', color: '#10D9A4', icon: Heart },
  { label: 'Patient', email: 'patient@medipulse.dev', color: '#3B82F6', icon: UserIcon },
  { label: 'Admin', email: 'admin@medipulse.dev', color: '#F59E0B', icon: Shield },
]

export default function LoginPage() {
  const {
    signIn,
    signInWithGoogle,
    signInWithPhone,
    verifyPhoneOTP,
    signUp,
    isLoading,
    isAuthenticated,
    loginError
  } = useAuthStore()
  const navigate = useNavigate()

  // Form states
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [err, setErr] = useState('')
  const [emailFocused, setEmailFocused] = useState(false)
  const [pwFocused, setPwFocused] = useState(false)

  // Phone auth states
  const [phone, setPhone] = useState('')
  const [showPhoneAuth, setShowPhoneAuth] = useState(false)
  const [otp, setOtp] = useState('')
  const [showOTP, setShowOTP] = useState(false)
  const [verificationId, setVerificationId] = useState('')

  // Sign up states
  const [showSignupMsg, setShowSignupMsg] = useState(false)
  const [showSignUp, setShowSignUp] = useState(false)
  const [fullName, setFullName] = useState('')
  const [signUpErrors, setSignUpErrors] = useState<string[]>([])

  const user = useAuthStore((s) => s.user)
  const [showWelcome, setShowWelcome] = useState(false)
  const [welcomeText, setWelcomeText] = useState('')

  useEffect(() => {
    // When authentication completes, show a small welcome message then redirect.
    if (isAuthenticated && user) {
      const roleLabel = user.role === 'doctor' ? 'Dr.' : user.role === 'admin' ? 'Admin' : ''
      const name = user.display_name || user.full_name || user.email || ''
      setWelcomeText(roleLabel ? `Welcome back ${roleLabel} ${name}` : `Welcome back ${name}`)
      setShowWelcome(true)

      const t = setTimeout(() => {
        setShowWelcome(false)
        navigate('/app', { replace: true })
      }, 900)

      return () => clearTimeout(t)
    }
  }, [isAuthenticated, user, navigate])

  useEffect(() => { if (loginError) setErr(loginError) }, [loginError])

  const fill = (e: string) => { setEmail(e); setPw(DEMO_USERS[e].password); setErr('') }

  // Email/Password submit
  const submitEmail = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setErr('')
    if (!email) { setErr('Email is required'); return }
    if (!pw) { setErr('Password is required'); return }
    const { error } = await signIn(email.trim(), pw)
    if (error) setErr(error)
  }

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    const { error } = await signInWithGoogle()
    if (error) setErr(error)
  }

  // Phone auth submit
  const submitPhone = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setErr('')
    if (!phone) { setErr('Phone number is required'); return }
    if (!isValidPhoneNumber(phone)) { setErr('Please enter a valid phone number'); return }

    const { error, verificationId } = await signInWithPhone(phone)
    if (error) {
      setErr(error)
    } else {
      setVerificationId(verificationId || '')
      setShowOTP(true)
    }
  }

  // OTP verification
  const submitOTP = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setErr('')
    if (!otp) { setErr('Verification code is required'); return }

    const { error } = await verifyPhoneOTP(phone, otp)
    if (error) setErr(error)
  }

  // Sign up submit
  const submitSignUp = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setSignUpErrors([])

    // Validation
    const errors: string[] = []
    if (!fullName) errors.push('Full name is required')
    if (!email) errors.push('Email is required')
    if (!pw) errors.push('Password is required')
    if (!isValidEmail(email)) errors.push('Please enter a valid email')

    const passwordValidation = isValidPassword(pw)
    if (!passwordValidation.valid) {
      errors.push(...passwordValidation.errors)
    }

    if (errors.length > 0) {
      setSignUpErrors(errors)
      return
    }

    const { error } = await signUp(email.trim(), pw, fullName.trim())
    if (error) setSignUpErrors([error])
  }

  // Medical Background Component
  const MedicalBackground = () => (
    <>
      {/* Animated ECG line */}
      <svg className="absolute top-20 left-0 w-full h-20" style={{ opacity: 0.3, zIndex: 0, pointerEvents: 'none' }}>
        <defs>
          <pattern id="ecg" x="0" y="0" width="100" height="20" patternUnits="userSpaceOnUse">
            <path d="M0,10 L20,10 L25,5 L30,15 L35,5 L40,10 L60,10 L65,5 L70,15 L75,5 L80,10 L100,10"
              stroke="#10D9A4" strokeWidth="1" fill="none" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ecg)" />
      </svg>

      {/* Floating medical crosses */}
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="absolute w-4 h-4 text-text-muted"
          style={{
            left: `${10 + (i * 12)}%`,
            top: `${15 + (i * 8)}%`,
            opacity: 0.25,
            animation: `float-medical ${8 + (i * 0.8)}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
            zIndex: 0
          }}
        >
          <UserIcon size={16} />
        </div>
      ))}

      {/* Rotating DNA helix */}
      <svg className="absolute right-1/4 top-1/3 w-20 h-48" style={{ opacity: 0.35, animation: 'dna-rotate 20s linear infinite', zIndex: 0 }}>
        {[...Array(10)].map((_, i) => (
          <g key={i}>
            <ellipse cx="40" cy={i * 20 + 10} rx="15" ry="3" fill="none" stroke="#7C5CFC" strokeWidth="1" />
            <line x1="40" y1={i * 20 + 7} x2="40" y2={i * 20 + 13} stroke="#7C5CFC" strokeWidth="1" />
          </g>
        ))}
      </svg>

      {/* Heartbeat pulse rings */}
      <div className="absolute left-1/4 bottom-1/3 w-32 h-32" style={{ zIndex: 0 }}>
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full border border-danger/60"
            style={{
              width: '120px',
              height: '120px',
              left: '0px',
              top: '0px',
              animation: `heart-pulse 3s ease-out infinite`,
              animationDelay: `${i}s`
            }}
          />
        ))}
        <div className="absolute w-4 h-4 bg-danger/80 rounded-full" style={{ left: '56px', top: '56px' }} />
      </div>

      {/* Grid of tiny medical crosses */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 8 L20 32 M8 20 L32 20' stroke='rgba(255,255,255,0.06)' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 40px',
          zIndex: 0
        }}
      />
    </>
  )

  return (
    <div className="min-h-screen bg-[#080A0F] flex lg:grid lg:grid-cols-2 relative overflow-hidden">
      {/* Left Panel */}
      <div
        className="hidden lg:flex"
        style={{
          flex: '0 0 46%',
          position: 'relative',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 52px',
          borderRight: '1px solid rgba(255,255,255,0.05)',
          overflow: 'hidden',
          minHeight: '100vh',
        }}
      >
        {/* Medical Background */}
        <MedicalBackground />
        {/* Doctor preview cards */}
        <div className="relative" style={{ zIndex: 1 }}>
          {[
            { name: 'Dr. Sarah Chen', specialty: 'Cardiologist', position: 'top-32 left-12', float: 'float-a' },
            { name: 'Dr. Michael Ross', specialty: 'Neurologist', position: 'top-1/2 right-8', float: 'float-b' },
            { name: 'Dr. Priya Patel', specialty: 'Pulmonologist', position: 'bottom-40 left-20', float: 'float-c' }
          ].map((doctor, i) => (
            <div
              key={i}
              className={`absolute ${doctor.position} bg-bg-secondary/70 backdrop-blur border border-bg-border rounded-xl p-3 flex items-center gap-2.5 ${doctor.float}`}
              style={{ animation: `${doctor.float} 6s ease-in-out infinite`, animationDelay: `${i * 0.5}s` }}
            >
              <div className="w-8 h-8 rounded-full bg-brand-muted flex items-center justify-center">
                <Stethoscope size={14} className="text-brand-light" />
              </div>
              <div className="text-right">
                <p className="text-2xs font-medium text-text-primary">{doctor.name}</p>
                <p className="text-2xs text-text-muted">{doctor.specialty}</p>
              </div>
              <div className="w-2 h-2 rounded-full bg-success" />
            </div>
          ))}
        </div>

        {/* Patient count ticker */}
        <div className="bg-bg-card/80 backdrop-blur border border-bg-border rounded-xl p-4 relative" style={{ zIndex: 1 }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
            </div>
            <span className="text-2xs text-success">Live monitoring</span>
          </div>
          <div className="border-t border-bg-border pt-3">
            <div className="text-2xl font-bold text-text-primary" style={{ fontFamily: "'Geist Mono',monospace" }}>
              <AnimCount to={10247} />
            </div>
            <p className="text-2xs text-text-muted">patients protected right now</p>
            <div className="flex gap-2 mt-2 text-2xs text-text-muted">
              <span>99.9%</span>
              <span>·</span>
              <span>87%</span>
              <span>·</span>
              <span>&lt; 200ms</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex flex-col items-center justify-center p-8 relative z-10">
        {/* back to home */}
        <Link to="/"
          className="absolute top-6 left-6 flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors">
          <ArrowLeft size={13} /> Home
        </Link>

        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-2xl bg-brand blur-md opacity-50" />
            <div className="relative w-14 h-14 rounded-2xl bg-brand flex items-center justify-center shadow-brand">
              <Activity size={24} className="text-white" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-text-primary tracking-tight">MediPulse</p>
            <p className="text-xs text-text-muted mt-0.5">Sign in to your account</p>
          </div>
        </div>

        {/* Card */}
        <div className="w-full max-w-sm bg-bg-secondary border border-bg-border rounded-2xl p-7 shadow-[0_24px_64px_rgba(0,0,0,0.5)]">

          {/* Demo role cards */}
          <div className="mb-6">
            <p className="text-2xs text-text-muted font-medium mb-2 uppercase tracking-wider">Quick access</p>
            <div className="grid grid-cols-4 gap-1.5">
              {DEMO_ROLES.map(({ label, email: de, color, icon: Icon }) => (
                <button
                  key={de}
                  onClick={() => fill(de)}
                  className={cn(
                    'flex flex-col items-center gap-1 py-2 px-1 rounded-lg border text-center transition-all',
                    'border-bg-border bg-bg-card hover:border-bg-border-light hover:bg-bg-elevated',
                    email === de && 'border-brand/40 bg-brand-muted'
                  )}
                  style={{
                    transition: email === de ? 'transform 150ms cubic-bezier(0.4,0,0.2,1)' : 'all 200ms',
                    transform: email === de ? 'scale(1.05)' : 'scale(1)'
                  }}
                >
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{
                    backgroundColor: email === de ? `${color}20` : 'rgba(55, 65, 81, 0.8)',
                    border: `1px solid ${email === de ? color : 'rgba(75, 85, 99, 0.6)'}`
                  }}>
                    <Icon size={14} style={{ color: email === de ? color : '#64748B' }} />
                  </div>
                  <span className="text-2xs text-text-muted leading-none">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-bg-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-bg-secondary px-3 text-2xs text-text-muted">or enter manually</span>
            </div>
          </div>

          {/* Form with floating labels */}
          <form onSubmit={submitEmail} className="space-y-6" noValidate>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setErr('') }}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                className={cn(
                  'w-full bg-bg-card border rounded-lg px-3 py-2.5 text-sm text-text-primary peer',
                  'placeholder:text-transparent focus:outline-none transition-colors',
                  err ? 'border-danger/50 focus:border-danger focus:ring-1 focus:ring-danger/20'
                    : 'border-bg-border focus:border-brand focus:ring-1 focus:ring-brand/20'
                )}
                placeholder="Email"
                autoComplete="email"
                id="email"
              />
              <label
                htmlFor="email"
                className="absolute left-3 text-xs transition-all pointer-events-none"
                style={{
                  top: email || emailFocused ? '6px' : '50%',
                  transform: email || emailFocused ? 'translateY(0)' : 'translateY(-50%)',
                  fontSize: email || emailFocused ? '10px' : '14px',
                  color: email || emailFocused ? '#7C5CFC' : '#64748B',
                  letterSpacing: email || emailFocused ? '0.05em' : '0'
                }}
              >
                Email
              </label>
            </div>

            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={pw}
                onChange={e => { setPw(e.target.value); setErr('') }}
                onFocus={() => setPwFocused(true)}
                onBlur={() => setPwFocused(false)}
                className={cn(
                  'w-full bg-bg-card border rounded-lg pl-3 pr-10 py-2.5 text-sm text-text-primary peer',
                  'placeholder:text-transparent focus:outline-none transition-colors',
                  err ? 'border-danger/50 focus:border-danger focus:ring-1 focus:ring-danger/20'
                    : 'border-bg-border focus:border-brand focus:ring-1 focus:ring-brand/20'
                )}
                placeholder="Password"
                autoComplete="current-password"
                id="password"
              />
              <label
                htmlFor="password"
                className="absolute left-3 text-xs transition-all pointer-events-none"
                style={{
                  top: pw || pwFocused ? '6px' : '50%',
                  transform: pw || pwFocused ? 'translateY(0)' : 'translateY(-50%)',
                  fontSize: pw || pwFocused ? '10px' : '14px',
                  color: pw || pwFocused ? '#7C5CFC' : '#64748B',
                  letterSpacing: pw || pwFocused ? '0.05em' : '0'
                }}
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
              >
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            {/* Error */}
            {err && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-danger/10 border border-danger/20 animate-fade-in">
                <AlertCircle size={13} className="text-danger flex-shrink-0" />
                <p className="text-xs text-danger">{err}</p>
              </div>
            )}

            {/* Submit with heartbeat animation */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                       bg-brand hover:bg-brand-light active:scale-[0.98] text-white text-sm font-medium
                       transition-all shadow-brand hover:shadow-[0_0_24px_rgba(124,92,252,0.4)]
                       disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              style={{
                animation: 'pulse-shadow 1.5s ease-out infinite'
              }}
            >
              {isLoading ? (
                <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Signing in…</>
              ) : (
                <>
                  <Activity size={14} className="animate-pulse" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Social buttons - Apple and Google */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-bg-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-bg-secondary px-3 text-2xs text-text-muted">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'Apple', icon: 'A', color: '#000000' },
              { name: 'Google', icon: 'G', color: '#4285F4' }
            ].map(provider => (
              <button
                key={provider.name}
                disabled
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-bg-border
                         bg-bg-card text-xs text-text-secondary font-medium
                         hover:border-bg-border-light hover:bg-bg-elevated transition-all
                         disabled:opacity-40 disabled:cursor-not-allowed"
                title="Coming soon — connect Supabase OAuth"
              >
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: provider.color }}>
                  {provider.icon}
                </div>
                {provider.name}
              </button>
            ))}
          </div>

          {/* Trust strip */}
          <div className="flex justify-center gap-6 mt-4 mb-4">
            {[
              { icon: Lock, text: '256-bit Encrypted' },
              { icon: Shield, text: 'HIPAA Compliant' },
              { icon: CheckCircle, text: 'SOC 2 Certified' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-1">
                <item.icon size={10} className="text-text-muted" />
                <span className="text-2xs text-text-muted">{item.text}</span>
                {i < 2 && <span className="text-text-muted mx-2">·</span>}
              </div>
            ))}
          </div>

          <div className="text-xs text-text-muted text-center mt-2">
            Don't have an account?{' '}
            <span
              className="text-brand-light cursor-pointer hover:underline"
              onClick={(e) => { e.preventDefault(); setShowSignupMsg(true); }}
            >
              Sign up
            </span>
            {showSignupMsg && (
              <div style={{
                position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
                background: '#1E2235', border: '1px solid rgba(124,92,252,0.3)',
                borderRadius: 12, padding: '12px 20px', zIndex: 100,
                display: 'flex', alignItems: 'center', gap: 10,
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#7C5CFC' }} />
                <p style={{ fontSize: 13, color: '#F1F5F9', margin: 0 }}>
                  Registration is currently available only through hospital administrators.
                </p>
                <button
                  type="button"
                  onClick={() => setShowSignupMsg(false)}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: 16, padding: 0, marginLeft: 8 }}
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Success welcome overlay shown briefly before redirect */}
        {showWelcome && (
          <div className="fixed inset-0 flex items-start justify-center pointer-events-none z-50">
            <div className="mt-24 bg-bg-card/95 text-text-primary border border-bg-border rounded-lg px-6 py-3 shadow-lg pointer-events-auto">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white">✓</div>
                <div className="text-sm font-medium">{welcomeText}</div>
              </div>
            </div>
          </div>
        )}

        {/* Demo hint */}
        <p className="lg:absolute bottom-6 left-1/2 -translate-x-1/2 text-2xs text-text-muted text-center max-w-xs">
          Demo: Use <code className="text-text-secondary font-mono bg-bg-elevated px-1 rounded">doctor@medipulse.dev</code> / <code className="text-text-secondary font-mono bg-bg-elevated px-1 rounded">patient@medipulse.dev</code> with password <code className="text-text-secondary font-mono bg-bg-elevated px-1 rounded">demo1234</code>
        </p>
      </div>

      {/* Custom animations */}
      <style>{`
      @keyframes pulse-shadow {
        0%   { box-shadow: 0 0 0 0 rgba(124,92,252,0.4) }
        70%  { box-shadow: 0 0 0 10px rgba(124,92,252,0) }
        100% { box-shadow: 0 0 0 0 rgba(124,92,252,0) }
      }
      @keyframes dna-rotate {
        from { transform: rotateY(0deg) }
        to   { transform: rotateY(360deg) }
      }
      @keyframes heart-pulse {
        0%   { transform: scale(1); opacity: 0.3 }
        50%  { transform: scale(1.5); opacity: 0 }
        100% { transform: scale(1); opacity: 0 }
      }
      @keyframes float-medical {
        0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.04 }
        50%       { transform: translateY(-15px) rotate(5deg); opacity: 0.06 }
      }
      @keyframes float-a { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
      @keyframes float-b { 0%,100%{transform:translateY(-6px)} 50%{transform:translateY(6px)} }
      @keyframes float-c { 0%,100%{transform:translateY(-10px)} 50%{transform:translateY(0)} }
    `}</style>
    </div>
  )
}
