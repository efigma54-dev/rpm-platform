/**
 * KpiCard — animated metric card for dashboard KPIs
 * Extracted from DashboardPage.tsx for reuse across pages
 */
import { useState, useEffect, useRef } from 'react'
import { TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

/* ─── animated counter ───────────────────────────────────────────── */
export function AnimCount({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const [val, setVal] = useState(0)
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1200, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setVal(parseFloat((ease * to).toFixed(decimals)))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [to, decimals])
  return <>{decimals ? val.toFixed(decimals) : val.toLocaleString()}</>
}

/* ─── KPI card component ─────────────────────────────────────────── */
export function KpiCard({ icon: Icon, label, value, suffix, delta, deltaLabel, color, delay }: {
  icon: any; label: string; value: number; suffix?: string
  delta?: string; deltaLabel?: string; color: string; delay: string
}) {
  return (
    <div className={cn('rise bg-bg-card border border-bg-border rounded-2xl p-5 flex flex-col gap-3',
      'hover:border-bg-border-light hover:shadow-[0_4px_20px_rgba(0,0,0,0.25)] transition-all duration-300')}
      style={{ animationDelay: delay, opacity: 0 }}>
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
          <Icon size={17} style={{ color }} />
        </div>
        {delta && (
          <div className="flex items-center gap-1 text-2xs font-medium text-success">
            <TrendingUp size={10} />{delta}
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-text-primary leading-none" style={{ fontFamily: "'Geist Mono',monospace" }}>
          <AnimCount to={value} />{suffix}
        </p>
        <p className="text-xs text-text-muted mt-1">{label}</p>
      </div>
      {deltaLabel && <p className="text-2xs text-text-muted border-t border-bg-border pt-2">{deltaLabel}</p>}
    </div>
  )
}
