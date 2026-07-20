/**
 * PortfolioPage — standalone portfolio showcase
 * Route: /portfolio  (public, no auth required)
 * Shows project cards; click opens the full ProjectModal
 */
import { useState } from 'react'
import {
  Activity, Shield, Brain, ExternalLink,
  Github, ArrowRight, Stethoscope,
} from 'lucide-react'
import { ProjectModal } from '@/components/portfolio/ProjectModal'
import { cn } from '@/lib/utils'

const PROJECTS = [
  {
    id: 'rpm',
    title: 'Remote Patient Monitoring',
    tagline: 'AI-powered real-time vitals for 10K+ patients',
    tags: ['AI Powered', 'Healthcare'],
    metrics: [
      { icon: Activity, value: '10K+', label: 'Patients' },
      { icon: Shield,   value: '99.9%', label: 'Uptime'   },
      { icon: Brain,    value: '87%',   label: 'Detection' },
    ],
    stack: ['React', 'Python', 'PostgreSQL', 'AWS'],
    color: '#7C5CFC',
    liveUrl:   'https://medipulse.vercel.app',
    githubUrl: 'https://github.com/yourhandle/rpm-platform',
    featured: true,
  },
]

function ProjectCard({
  project,
  onOpen,
}: {
  project: typeof PROJECTS[0]
  onOpen: () => void
}) {
  return (
    <div
      className={cn(
        'group relative card-elevated p-0 overflow-hidden cursor-pointer',
        'hover:border-bg-border-light hover:shadow-glow transition-all duration-300',
        project.featured && 'ring-1 ring-brand/20'
      )}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      aria-label={`View ${project.title} project details`}
    >
      {/* featured pill */}
      {project.featured && (
        <div className="absolute top-3 left-3 z-10">
          <span className="badge badge-brand text-2xs">Featured</span>
        </div>
      )}

      {/* hero */}
      <div className="relative h-36 bg-bg-card overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{ background: `radial-gradient(circle at 30% 50%, ${project.color}, transparent 70%)` }}
        />
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute inset-0 flex items-center justify-center gap-2">
          {[40,60,45,75,55,68,50,80].map((h, i) => (
            <div
              key={i}
              className="w-2 rounded-sm transition-all duration-700 group-hover:opacity-100 opacity-60"
              style={{ height: `${h * 0.38}px`, background: project.color }}
            />
          ))}
        </div>
        {/* live dot */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
          <span className="live-dot" />
          <span className="text-2xs text-success font-medium">Live</span>
        </div>
      </div>

      {/* body */}
      <div className="p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary group-hover:text-brand-light transition-colors">
            {project.title}
          </h3>
          <p className="text-xs text-text-muted mt-1">{project.tagline}</p>
        </div>

        {/* metrics */}
        <div className="flex gap-3">
          {project.metrics.map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center flex-1">
              <p className="text-sm font-bold text-text-primary">{value}</p>
              <p className="text-2xs text-text-muted">{label}</p>
            </div>
          ))}
        </div>

        {/* tags */}
        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <span key={t} className="badge badge-brand">{t}</span>
          ))}
        </div>

        {/* stack */}
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((s) => (
            <span key={s} className="text-2xs px-2 py-0.5 rounded-md bg-bg-elevated border border-bg-border text-text-muted">
              {s}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div className="flex items-center justify-between pt-1 border-t border-bg-border">
          <span className="text-xs text-brand-light font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
            View details <ArrowRight size={12} />
          </span>
          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
               className="text-text-muted hover:text-brand-light transition-colors p-1">
              <ExternalLink size={13} />
            </a>
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
               className="text-text-muted hover:text-text-primary transition-colors p-1">
              <Github size={13} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PortfolioPage() {
  const [openId, setOpenId] = useState<string | null>(null)
  const activeProject = PROJECTS.find((p) => p.id === openId)

  return (
    <div className="min-h-screen bg-bg-primary bg-grid">
      {/* Nav */}
      <header className="border-b border-bg-border bg-bg-secondary/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center shadow-brand">
              <Stethoscope size={14} className="text-white" />
            </div>
            <span className="font-semibold text-text-primary text-sm">MediPulse</span>
          </div>
          <nav className="flex items-center gap-6 text-xs text-text-muted">
            <a href="#projects" className="hover:text-text-primary transition-colors">Projects</a>
            <a href="https://github.com/yourhandle/rpm-platform" target="_blank" rel="noopener noreferrer"
               className="hover:text-text-primary transition-colors flex items-center gap-1">
              <Github size={13} /> GitHub
            </a>
            <a href="/login" className="btn-primary text-xs py-1.5 px-4">
              Live Demo
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 py-16 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-muted border border-brand/25 mb-2">
          <span className="live-dot" />
          <span className="text-xs text-brand-light font-medium">Platform is live</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary leading-tight">
          AI-Powered<br />
          <span className="text-gradient">Patient Monitoring</span>
        </h1>
        <p className="text-text-secondary max-w-xl mx-auto text-sm leading-relaxed">
          Real-time vitals tracking, predictive health analytics, and intelligent alerting
          for 10,000+ patients across hospital networks. Built on a zero-cost cloud stack.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <a href="/login" className="btn-primary gap-2">
            Open Dashboard <ArrowRight size={14} />
          </a>
          <a href="https://github.com/yourhandle/rpm-platform" target="_blank" rel="noopener noreferrer"
             className="btn-secondary gap-2">
            <Github size={14} /> View Code
          </a>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-bg-border bg-bg-secondary/50 py-6">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { val: '10K+',  label: 'Patients Monitored'  },
            { val: '99.9%', label: 'System Uptime'       },
            { val: '24/7',  label: 'Monitoring Coverage' },
            { val: '87%',   label: 'Early Detection Rate'},
          ].map(({ val, label }) => (
            <div key={label}>
              <p className="text-2xl font-bold text-text-primary">{val}</p>
              <p className="text-xs text-text-muted mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Projects grid */}
      <section id="projects" className="max-w-5xl mx-auto px-6 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-text-primary">Projects</h2>
            <p className="text-sm text-text-muted mt-0.5">Click any card to see full details</p>
          </div>
          <span className="badge badge-success">{PROJECTS.length} project{PROJECTS.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.id} project={p} onOpen={() => setOpenId(p.id)} />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-bg-border py-8 text-center text-xs text-text-muted">
        Built with React · FastAPI · Supabase · Groq AI · Deployed on Vercel
      </footer>

      {/* Modal */}
      {activeProject && (
        <ProjectModal
          open={!!openId}
          onClose={() => setOpenId(null)}
          liveUrl={activeProject.liveUrl}
          githubUrl={activeProject.githubUrl}
        />
      )}
    </div>
  )
}
