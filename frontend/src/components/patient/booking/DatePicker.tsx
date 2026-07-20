import { cn } from '@/lib/utils'

interface DatePickerProps {
  selectedDate: string | null
  onSelect: (date: string) => void
}

export function DatePicker({ selectedDate, onSelect }: DatePickerProps) {
  // Generate next 14 days
  const dates = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  }).filter(d => d.getDay() !== 0 && d.getDay() !== 6) // Skip weekends

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
      {dates.map((date, i) => {
        const dateStr = date.toISOString().split('T')[0]
        const isSelected = selectedDate === dateStr
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
        const dayNum = date.getDate()
        const monthName = date.toLocaleDateString('en-US', { month: 'short' })

        return (
          <button
            key={dateStr}
            onClick={() => onSelect(dateStr)}
            className={cn(
              "flex flex-col items-center justify-center min-w-[72px] h-[88px] rounded-2xl border transition-all flex-shrink-0",
              isSelected
                ? "bg-brand text-white border-brand shadow-brand shadow-lg"
                : "bg-bg-card border-bg-border text-text-secondary hover:border-brand/30 hover:bg-bg-elevated"
            )}
          >
            <span className={cn("text-xs font-medium mb-1", isSelected ? "text-brand-light" : "text-text-muted")}>
              {dayName}
            </span>
            <span className="text-xl font-bold mb-0.5">{dayNum}</span>
            <span className={cn("text-2xs font-medium uppercase tracking-wider", isSelected ? "text-brand-light" : "text-text-muted")}>
              {monthName}
            </span>
          </button>
        )
      })}
    </div>
  )
}
