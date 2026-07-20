import { Doctor } from '@/types'
import { Star, MapPin, Stethoscope, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DoctorCardProps {
  doctor: Doctor
  isSelected?: boolean
  onSelect?: (doctor: Doctor) => void
}

export function DoctorCard({ doctor, isSelected, onSelect }: DoctorCardProps) {
  return (
    <div 
      className={cn(
        "p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-4",
        isSelected 
          ? "bg-brand/5 border-brand/40 shadow-[0_0_0_1px_rgba(var(--brand),0.4)]" 
          : "bg-bg-card border-bg-border hover:border-brand/30 hover:shadow-sm"
      )}
      onClick={() => onSelect?.(doctor)}
    >
      <div className="flex gap-4">
        <img 
          src={doctor.avatarUrl} 
          alt={doctor.name} 
          className="w-16 h-16 rounded-xl object-cover border border-bg-border flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold text-text-primary truncate">{doctor.name}</h4>
            <div className="flex items-center gap-1 text-2xs font-medium text-warning bg-warning/10 px-1.5 py-0.5 rounded-md flex-shrink-0">
              <Star size={10} className="fill-warning" />
              <span>{doctor.rating}</span>
            </div>
          </div>
          <p className="text-xs text-text-secondary font-medium mt-0.5 flex items-center gap-1">
            <Stethoscope size={12} className="text-brand" />
            {doctor.specialty}
          </p>
          <p className="text-2xs text-text-muted mt-1 flex items-center gap-1 truncate">
            <MapPin size={10} />
            {doctor.hospital}
          </p>
        </div>
      </div>
      
      <div className="pt-3 border-t border-bg-border flex items-center justify-between">
        <div className="text-2xs text-text-muted">
          <span className="font-semibold text-text-primary">${doctor.consultationFee}</span> / visit
        </div>
        <div className="text-2xs text-text-muted flex items-center gap-1">
          <Clock size={10} />
          {doctor.experience} yrs exp
        </div>
      </div>
    </div>
  )
}
