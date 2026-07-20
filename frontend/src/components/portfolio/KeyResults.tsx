import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Shield, Clock, Zap } from 'lucide-react'

interface KeyResultsProps {
  className?: string
}

export default function KeyResults({ className = '' }: KeyResultsProps) {
  const [counters, setCounters] = useState({
    patients: 0,
    uptime: 0,
    coverage: 0,
    detection: 0
  })

  useEffect(() => {
    // Animate counters when component mounts
    const timer = setTimeout(() => {
      setCounters({
        patients: 10487,
        uptime: 99.9,
        coverage: 87.3,
        detection: 94.2
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const Counter = ({ 
    value, 
    suffix = '', 
    decimals = 0,
    icon,
    label,
    delay = 0 
  }: { 
    value: number; 
    suffix?: string; 
    decimals?: number;
    icon: React.ReactNode;
    label: string;
    delay?: number;
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay }}
      className="text-center"
    >
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand to-brand-light flex items-center justify-center mx-auto mb-3 shadow-brand">
        {icon}
      </div>
      <motion.div
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1, delay: delay + 0.2 }}
        className="text-3xl md:text-4xl font-bold text-gradient"
      >
        {value.toLocaleString(undefined, { 
          minimumFractionDigits: decimals, 
          maximumFractionDigits: decimals 
        })}{suffix}
      </motion.div>
      <p className="text-sm md:text-base text-text-secondary mt-2">{label}</p>
    </motion.div>
  )

  return (
    <div className={`py-12 ${className}`}>
      <div className="text-center mb-12">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-4xl font-bold text-gradient mb-4"
        >
          Key Results
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-text-secondary max-w-2xl mx-auto"
        >
          Real-world impact achieved through innovative remote monitoring
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
        <Counter
          value={counters.patients}
          suffix="+"
          icon={<Users className="w-6 h-6 text-white" />}
          label="Patients Monitored"
          delay={0}
        />

        <Counter
          value={counters.uptime}
          suffix="%"
          decimals={1}
          icon={<Shield className="w-6 h-6 text-white" />}
          label="System Uptime"
          delay={0.1}
        />

        <Counter
          value={counters.coverage}
          suffix="%"
          decimals={1}
          icon={<Clock className="w-6 h-6 text-white" />}
          label="24/7 Monitoring"
          delay={0.2}
        />

        <Counter
          value={counters.detection}
          suffix="%"
          decimals={1}
          icon={<Zap className="w-6 h-6 text-white" />}
          label="Early Detection Rate"
          delay={0.3}
        />
      </div>

      {/* Additional Stats */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mt-16 text-center"
      >
        <div className="inline-flex items-center gap-8 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-muted/20 to-transparent border border-brand/20">
          <div className="text-left">
            <p className="text-sm text-text-muted">Cost Efficiency</p>
            <p className="text-xl font-bold text-text-primary">₹0/month</p>
          </div>
          <div className="text-left">
            <p className="text-sm text-text-muted">Response Time</p>
            <p className="text-xl font-bold text-text-primary">&lt; 2 min</p>
          </div>
          <div className="text-left">
            <p className="text-sm text-text-muted">Client Satisfaction</p>
            <p className="text-xl font-bold text-text-primary">98%</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
