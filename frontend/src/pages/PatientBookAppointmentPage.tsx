import { useEffect, useState } from 'react'
import { CalendarPlus, CheckCircle, Search, ArrowRight, User, Calendar, Clock, Video, MapPin, ChevronLeft } from 'lucide-react'
import { useDoctorStore } from '@/store/doctorStore'
import { useAppointmentStore } from '@/store/appointmentStore'
import { useAuthStore } from '@/store/authStore'
import { DoctorCard } from '@/components/patient/booking/DoctorCard'
import { DatePicker } from '@/components/patient/booking/DatePicker'
import { TimeSlotSelector } from '@/components/patient/booking/TimeSlotSelector'
import { ConfirmationModal } from '@/components/patient/booking/ConfirmationModal'
import { MockDoctorService } from '@/services/mockDoctorService'
import { TimeSlot } from '@/types'
import { cn } from '@/lib/utils'

export default function PatientBookAppointmentPage() {
  const user = useAuthStore(s => s.user)
  const { doctors, specialties, fetchDoctors, fetchSpecialties } = useDoctorStore()
  const { 
    currentStep, setStep, bookingData, updateBookingData, 
    submitBooking, resetBooking, isBooking 
  } = useAppointmentStore()

  // Local state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  // Initialize
  useEffect(() => {
    fetchSpecialties()
    fetchDoctors()
    return () => resetBooking()
  }, [])

  // Handle Search
  useEffect(() => {
    const delay = setTimeout(() => {
      fetchDoctors(searchQuery, selectedSpecialty)
    }, 300)
    return () => clearTimeout(delay)
  }, [searchQuery, selectedSpecialty])

  // Handle Date Selection -> fetch slots
  useEffect(() => {
    if (bookingData.doctorId && bookingData.date) {
      setSlotsLoading(true)
      MockDoctorService.getAvailableSlots(bookingData.doctorId, bookingData.date)
        .then(slots => {
          setAvailableSlots(slots)
          setSlotsLoading(false)
        })
    }
  }, [bookingData.doctorId, bookingData.date])

  const handleConfirm = async () => {
    if (!user) return
    const success = await submitBooking(user.id)
    if (success) {
      setShowConfirm(false)
      setStep(4) // Success step
    }
  }

  // Render Success Step
  if (currentStep === 4) {
    return (
      <div className="max-w-2xl mx-auto py-10 animate-in fade-in zoom-in-95">
        <div className="card-elevated p-10 text-center">
          <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-success" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-2">Appointment Confirmed!</h1>
          <p className="text-text-secondary mb-8">Your appointment has been successfully scheduled.</p>

          <div className="bg-bg-elevated p-6 rounded-2xl border border-bg-border text-left mb-8 max-w-sm mx-auto">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="text-brand" size={18} />
                <span className="text-sm font-medium text-text-primary">{bookingData.doctorName}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="text-brand" size={18} />
                <span className="text-sm font-medium text-text-primary">
                  {bookingData.date && new Date(bookingData.date).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="text-brand" size={18} />
                <span className="text-sm font-medium text-text-primary">{bookingData.time}</span>
              </div>
              <div className="flex items-center gap-3">
                {bookingData.type === 'Video Visit' ? <Video className="text-brand" size={18} /> : <MapPin className="text-brand" size={18} />}
                <span className="text-sm font-medium text-text-primary">{bookingData.type}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="btn btn-outline flex items-center justify-center gap-2" onClick={() => resetBooking()}>
              <CalendarPlus size={16} /> Book Another
            </button>
            <a href="/portal/appointments" className="btn btn-primary flex items-center justify-center gap-2">
              View Appointments <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in fade-in slide-in-from-bottom-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        {currentStep > 1 && (
          <button 
            onClick={() => setStep(currentStep - 1)}
            className="w-10 h-10 rounded-full bg-bg-elevated flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-border transition-colors border border-bg-border"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {currentStep === 1 ? 'Find a Doctor' : currentStep === 2 ? 'Select Date & Time' : 'Appointment Details'}
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Step {currentStep} of 3
          </p>
        </div>
      </div>

      <div className="card-elevated p-6 min-h-[400px]">
        {/* Step 1: Select Doctor */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-text-muted" size={18} />
                <input 
                  type="text" 
                  placeholder="Search doctors by name or condition..." 
                  className="w-full bg-bg-secondary border border-bg-border rounded-xl h-12 pl-10 pr-4 text-sm focus:outline-none focus:border-brand transition-colors"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="bg-bg-secondary border border-bg-border rounded-xl h-12 px-4 text-sm focus:outline-none focus:border-brand transition-colors w-full sm:w-48 appearance-none"
                value={selectedSpecialty}
                onChange={e => setSelectedSpecialty(e.target.value)}
              >
                <option value="">All Specialties</option>
                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctors.map(doc => (
                <DoctorCard 
                  key={doc.id} 
                  doctor={doc} 
                  isSelected={bookingData.doctorId === doc.id}
                  onSelect={(d) => {
                    updateBookingData({ 
                      doctorId: d.id, doctorName: d.name, doctorSpecialty: d.specialty 
                    })
                  }}
                />
              ))}
              {doctors.length === 0 && (
                <div className="col-span-full py-12 text-center">
                  <p className="text-text-secondary">No doctors found matching your criteria.</p>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-bg-border flex justify-end">
              <button 
                disabled={!bookingData.doctorId}
                onClick={() => setStep(2)}
                className="btn btn-primary disabled:opacity-50 flex items-center gap-2"
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {currentStep === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-text-primary">Select a Date</h3>
              <DatePicker 
                selectedDate={bookingData.date}
                onSelect={(d) => {
                  updateBookingData({ date: d, time: null }) // reset time on new date
                }}
              />
            </div>

            {bookingData.date && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-text-primary">Select a Time</h3>
                <TimeSlotSelector 
                  slots={availableSlots}
                  selectedTime={bookingData.time}
                  onSelect={(t) => updateBookingData({ time: t })}
                  isLoading={slotsLoading}
                />
              </div>
            )}

            <div className="pt-6 border-t border-bg-border flex justify-between">
              <button onClick={() => setStep(1)} className="btn btn-outline">Back</button>
              <button 
                disabled={!bookingData.date || !bookingData.time}
                onClick={() => setStep(3)}
                className="btn btn-primary disabled:opacity-50 flex items-center gap-2"
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Details */}
        {currentStep === 3 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
            
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-text-primary">Consultation Type</h3>
              <div className="flex gap-4">
                <button 
                  onClick={() => updateBookingData({ type: 'Video Visit' })}
                  className={cn(
                    "flex-1 p-4 rounded-xl border transition-all text-left flex flex-col gap-2",
                    bookingData.type === 'Video Visit' 
                      ? "bg-brand/10 border-brand shadow-[0_0_0_1px_rgba(var(--brand),0.3)]"
                      : "bg-bg-secondary border-bg-border hover:border-brand/40"
                  )}
                >
                  <Video size={20} className={bookingData.type === 'Video Visit' ? 'text-brand' : 'text-text-muted'} />
                  <div>
                    <p className={cn("text-sm font-semibold", bookingData.type === 'Video Visit' ? 'text-brand' : 'text-text-primary')}>Video Visit</p>
                    <p className="text-xs text-text-muted mt-0.5">Consult with your doctor online</p>
                  </div>
                </button>
                <button 
                  onClick={() => updateBookingData({ type: 'In-person' })}
                  className={cn(
                    "flex-1 p-4 rounded-xl border transition-all text-left flex flex-col gap-2",
                    bookingData.type === 'In-person' 
                      ? "bg-brand/10 border-brand shadow-[0_0_0_1px_rgba(var(--brand),0.3)]"
                      : "bg-bg-secondary border-bg-border hover:border-brand/40"
                  )}
                >
                  <MapPin size={20} className={bookingData.type === 'In-person' ? 'text-brand' : 'text-text-muted'} />
                  <div>
                    <p className={cn("text-sm font-semibold", bookingData.type === 'In-person' ? 'text-brand' : 'text-text-primary')}>In-person</p>
                    <p className="text-xs text-text-muted mt-0.5">Visit the clinic directly</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-text-primary">Reason for Visit (Optional)</h3>
              <textarea 
                className="w-full bg-bg-secondary border border-bg-border rounded-xl p-4 text-sm focus:outline-none focus:border-brand transition-colors min-h-[120px] resize-none"
                placeholder="Briefly describe your symptoms or reason for consultation..."
                value={bookingData.reason}
                onChange={e => updateBookingData({ reason: e.target.value })}
              />
            </div>

            <div className="pt-6 border-t border-bg-border flex justify-between">
              <button onClick={() => setStep(2)} className="btn btn-outline">Back</button>
              <button 
                disabled={!bookingData.type}
                onClick={() => setShowConfirm(true)}
                className="btn btn-primary disabled:opacity-50"
              >
                Review & Book
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmationModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        isSubmitting={isBooking}
        bookingDetails={bookingData as any}
      />
    </div>
  )
}
