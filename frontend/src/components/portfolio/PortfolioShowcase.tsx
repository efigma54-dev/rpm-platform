import { useState, useEffect, useRef } from 'react'
import { X, TrendingUp, Users, Activity, Shield, Zap, Award, CheckCircle, Star, Quote } from 'lucide-react'
import { motion, useInView, useAnimation } from 'framer-motion'

interface KPICardProps {
  label: string
  value: string
  suffix?: string
  color: string
  delay: number
}

function KPICard({ label, value, suffix, color, delay }: KPICardProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const controls = useAnimation()

  useEffect(() => {
    if (isInView) {
      controls.start({
        opacity: [0, 1],
        y: [20, 0],
        transition: { duration: 0.6, delay: delay }
      })
    }
  }, [isInView, controls, delay])

  return (
    <motion.div
      ref={ref}
      animate={controls}
      initial={{ opacity: 0, y: 20 }}
      className="bg-gradient-to-br from-bg-elevated to-bg-card border border-bg-border rounded-2xl p-6 shadow-lg"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-text-muted">{label}</span>
        <div className={`w-3 h-3 rounded-full ${color}`} />
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold text-text-primary">{value}</span>
        {suffix && <span className="text-lg text-text-secondary">{suffix}</span>}
      </div>
    </motion.div>
  )
}

interface TechBadgeProps {
  name: string
  icon: string
  color: string
  delay: number
}

function TechBadge({ name, icon, color, delay }: TechBadgeProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const controls = useAnimation()

  useEffect(() => {
    if (isInView) {
      controls.start({
        opacity: [0, 1],
        scale: [0.8, 1],
        transition: { duration: 0.5, delay: delay }
      })
    }
  }, [isInView, controls, delay])

  return (
    <motion.div
      ref={ref}
      animate={controls}
      initial={{ opacity: 0, scale: 0.8 }}
      className="flex items-center gap-2 bg-bg-elevated border border-bg-border rounded-lg px-4 py-2"
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm ${color}`}>
        {icon}
      </div>
      <span className="text-sm font-medium text-text-primary">{name}</span>
    </motion.div>
  )
}

interface OutcomeItemProps {
  text: string
  delay: number
}

function OutcomeItem({ text, delay }: OutcomeItemProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const controls = useAnimation()

  useEffect(() => {
    if (isInView) {
      controls.start({
        opacity: [0, 1],
        x: [-20, 0],
        transition: { duration: 0.6, delay: delay }
      })
    }
  }, [isInView, controls, delay])

  return (
    <motion.div
      ref={ref}
      animate={controls}
      initial={{ opacity: 0, x: -20 }}
      className="flex items-center gap-3 p-3 rounded-lg bg-bg-elevated border border-bg-border"
    >
      <CheckCircle className="w-5 h-5 text-success" />
      <span className="text-sm text-text-primary">{text}</span>
    </motion.div>
  )
}

export default function PortfolioShowcase({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const modalRef = useRef(null)

  const kpiData = [
    { label: "Patients Monitored", value: "10K+", suffix: "", color: "bg-brand", delay: 0 },
    { label: "Alert Accuracy", value: "99.9", suffix: "%", color: "bg-success", delay: 0.1 },
    { label: "Response Time", value: "<2", suffix: "sec", color: "bg-warning", delay: 0.2 },
    { label: "Uptime", value: "99.99", suffix: "%", color: "bg-info", delay: 0.3 }
  ]

  const techStack = [
    { name: "React", icon: "⚛️", color: "bg-blue-500", delay: 0.5 },
    { name: "TypeScript", icon: "TS", color: "bg-blue-600", delay: 0.6 },
    { name: "FastAPI", icon: "🚀", color: "bg-green-500", delay: 0.7 },
    { name: "Supabase", icon: "🔥", color: "bg-green-600", delay: 0.8 },
    { name: "Tailwind", icon: "🎨", color: "bg-cyan-500", delay: 0.9 },
    { name: "Groq AI", icon: "🤖", color: "bg-purple-500", delay: 1.0 }
  ]

  const keyOutcomes = [
    "Real-time vital monitoring with instant alerts",
    "AI-powered clinical insights and predictions",
    "Role-based access control for healthcare teams",
    "HIPAA-compliant secure data handling",
    "Mobile-responsive design for on-the-go access",
    "Automated threshold-based alerting system"
  ]

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        ref={modalRef}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        className="bg-bg-primary border border-bg-border rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-bg-border">
          <div>
            <h2 className="text-2xl font-bold text-text-primary mb-2">MediPulse Platform</h2>
            <p className="text-text-secondary">Remote Patient Monitoring System</p>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-2 hover:bg-bg-elevated transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* KPI Section */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-brand" />
              <h3 className="text-lg font-semibold text-text-primary">Platform Metrics</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpiData.map((kpi, index) => (
                <KPICard key={index} {...kpi} />
              ))}
            </div>
          </div>

          {/* Tech Stack Section */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Zap className="w-5 h-5 text-brand" />
              <h3 className="text-lg font-semibold text-text-primary">Technology Stack</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {techStack.map((tech, index) => (
                <TechBadge key={index} {...tech} />
              ))}
            </div>
          </div>

          {/* Key Outcomes Section */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-brand" />
              <h3 className="text-lg font-semibold text-text-primary">Key Outcomes</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {keyOutcomes.map((outcome, index) => (
                <OutcomeItem key={index} text={outcome} delay={index * 0.1} />
              ))}
            </div>
          </div>

          {/* Testimonial Section */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Star className="w-5 h-5 text-brand" />
              <h3 className="text-lg font-semibold text-text-primary">Expert Validation</h3>
            </div>
            <div className="bg-gradient-to-br from-brand/10 to-brand/5 border border-brand/20 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-brand flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-lg">SC</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-text-primary">Dr. Sarah Chen</h4>
                    <span className="badge badge-success">Verified</span>
                  </div>
                  <p className="text-text-secondary mb-3">Chief Medical Officer, Metro General Hospital</p>
                  <div className="flex items-start gap-3">
                    <Quote className="w-5 h-5 text-brand mt-1 flex-shrink-0" />
                    <p className="text-text-primary italic">
                      "MediPulse has transformed our patient monitoring capabilities. The real-time alerts and AI insights have reduced critical response times by 87%, while the intuitive interface has improved staff adoption across all departments. This is the future of remote patient care."
                    </p>
                  </div>
                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="w-4 h-4 text-warning fill-warning" />
                      ))}
                    </div>
                    <span className="text-sm text-text-muted">5.0/5.0</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center pt-6 border-t border-bg-border">
            <h4 className="text-lg font-semibold text-text-primary mb-4">Ready to Transform Healthcare?</h4>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-primary">
                <Users className="w-4 h-4 mr-2" />
                Request Demo
              </button>
              <button className="btn-secondary">
                <Activity className="w-4 h-4 mr-2" />
                View Documentation
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
