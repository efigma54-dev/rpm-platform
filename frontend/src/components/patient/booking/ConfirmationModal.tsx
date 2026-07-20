import { cn } from '@/lib/utils'
import { Calendar, Clock, Video, MapPin, CheckCircle2, X } from 'lucide-react'

interface ConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isSubmitting: boolean
  bookingDetails: {
    doctorName: string
    doctorSpecialty: string
    date: string
    time: string
    type: 'Video Visit' | 'In-person'
    reason: string
  }
}

export function ConfirmationModal({
  isOpen, onClose, onConfirm, isSubmitting, bookingDetails
}: ConfirmationModalProps) {
  if (!isOpen) return null
  
  const { doctorName, doctorSpecialty, date, time, type, reason } = bookingDetails
  
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-bg-primary/80 backdrop-blur-sm transition-opacity"
        onClick={!isSubmitting ? onClose : undefined}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md bg-bg-secondary rounded-3xl border border-bg-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-bg-border">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-text-primary">Confirm Appointment</h3>
              <p className="text-sm text-text-muted mt-1">Please review the details below</p>
            </div>
            <button 
              onClick={onClose}
              disabled={isSubmitting}
              className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center text-text-muted hover:text-text-primary transition-colors disabled:opacity-50"
            >
              <X size={16} />
            </button>
          </div>
        </div>
        
        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Doctor Info */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-bg-card border border-bg-border">
            <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 size={24} className="text-brand" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary">{doctorName}</p>
              <p className="text-xs text-text-secondary">{doctorSpecialty}</p>
            </div>
          </div>
          
          {/* Details */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar size={16} className="text-brand mt-0.5" />
              <div>
                <p className="text-xs text-text-muted uppercase tracking-wider font-semibold">Date</p>
                <p className="text-sm font-medium text-text-primary mt-0.5">{formattedDate}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Clock size={16} className="text-brand mt-0.5" />
              <div>
                <p className="text-xs text-text-muted uppercase tracking-wider font-semibold">Time</p>
                <p className="text-sm font-medium text-text-primary mt-0.5">{time}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              {type === 'Video Visit' ? (
                <Video size={16} className="text-brand mt-0.5" />
              ) : (
                <MapPin size={16} className="text-brand mt-0.5" />
              )}
              <div>
                <p className="text-xs text-text-muted uppercase tracking-wider font-semibold">Consultation Type</p>
                <p className="text-sm font-medium text-text-primary mt-0.5">{type}</p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-bg-border">
              <p className="text-xs text-text-muted uppercase tracking-wider font-semibold mb-1">Reason for Visit</p>
              <p className="text-sm text-text-secondary leading-relaxed bg-bg-elevated p-3 rounded-xl border border-bg-border">
                {reason || 'Not specified'}
              </p>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-6 bg-bg-card border-t border-bg-border flex gap-3">
          <button 
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 rounded-xl font-semibold text-text-secondary bg-bg-elevated hover:bg-bg-border transition-colors disabled:opacity-50 text-sm"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            disabled={isSubmitting}
            className={cn(
              "flex-1 py-3 px-4 rounded-xl font-semibold text-white transition-all text-sm flex items-center justify-center gap-2",
              isSubmitting 
                ? "bg-brand/70 cursor-wait" 
                : "bg-brand hover:bg-brand-light shadow-brand/20 shadow-lg"
            )}
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Confirming...
              </>
            ) : (
              'Confirm Booking'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
