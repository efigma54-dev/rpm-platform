import { TimeSlot } from '@/types'
import { cn } from '@/lib/utils'
import { Clock } from 'lucide-react'

interface TimeSlotSelectorProps {
  slots: TimeSlot[]
  selectedTime: string | null
  onSelect: (time: string) => void
  isLoading?: boolean
}

export function TimeSlotSelector({ slots, selectedTime, onSelect, isLoading }: TimeSlotSelectorProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-10 bg-bg-elevated rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (slots.length === 0) {
    return (
      <div className="py-8 text-center bg-bg-card rounded-2xl border border-bg-border border-dashed">
        <Clock size={24} className="mx-auto text-text-muted mb-2 opacity-50" />
        <p className="text-sm font-medium text-text-secondary">No slots available</p>
        <p className="text-xs text-text-muted mt-1">Please select another date</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
      {slots.map((slot) => {
        const isSelected = selectedTime === slot.time
        return (
          <button
            key={slot.id}
            disabled={!slot.isAvailable}
            onClick={() => slot.isAvailable && onSelect(slot.time)}
            className={cn(
              "flex items-center justify-center py-2.5 px-2 rounded-xl text-xs font-semibold transition-all border",
              !slot.isAvailable
                ? "bg-bg-secondary border-transparent text-text-muted opacity-50 cursor-not-allowed line-through"
                : isSelected
                ? "bg-brand/10 border-brand/30 text-brand shadow-[0_0_0_1px_rgba(var(--brand),0.2)]"
                : "bg-bg-card border-bg-border text-text-secondary hover:border-brand/30 hover:text-text-primary"
            )}
          >
            {slot.time}
          </button>
        )
      })}
    </div>
  )
}
