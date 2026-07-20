/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User, Video, Phone, Check } from 'lucide-react';

const BookAppointmentPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const doctorId = searchParams.get('doctor');
  const selectedTime = searchParams.get('time');
  
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(selectedTime || '');
  const [appointmentType, setAppointmentType] = useState<'video' | 'phone'>('video');
  const [step, setStep] = useState(1);

  const doctors: Record<string, any> = {
    '1': {
      name: 'Dr. Aisha Mehta',
      specialty: 'Cardiologist',
      photo: '/images/doctors/aisha.png',
      color: '#EF4444'
    },
    '2': {
      name: 'Dr. Rahul Nair',
      specialty: 'Neurologist',
      photo: '/images/doctors/rahul.png',
      color: '#7C5CFC'
    },
    '3': {
      name: 'Dr. Priya Sharma',
      specialty: 'Ophthalmologist',
      photo: '/images/doctors/priya.png',
      color: '#3B82F6'
    },
    '4': {
      name: 'Dr. James Okafor',
      specialty: 'Pulmonologist',
      photo: '/images/doctors/james.png',
      color: '#10D9A4'
    }
  };

  const doctor = doctors[doctorId || '1'];
  const timeSlots = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'];

  const handleConfirm = () => {
    // Here you would normally send the appointment data to your backend
    navigate('/appointments');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#06060A', color: '#F1F5F9' }}>
      <div style={{ 
        padding: '80px 20px 40px',
        background: 'linear-gradient(135deg, #06060A 0%, #0A0A0F 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <button
            onClick={() => navigate(`/doctor/${doctorId}`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              padding: '8px 16px',
              color: '#94A3B8',
              cursor: 'pointer',
              marginBottom: '24px'
            }}
          >
            <ArrowLeft size={16} />
            Back to Doctor Profile
          </button>
          
          <h1 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '16px' }}>
            Book Appointment
          </h1>
          <p style={{ fontSize: '16px', color: '#94A3B8' }}>
            Schedule your consultation with {doctor.name}
          </p>
        </div>
      </div>

      <div style={{ padding: '40px 20px', maxWidth: '800px', margin: '0 auto' }}>
        {/* Doctor Info */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <img
            src={doctor.photo}
            alt={doctor.name}
            onError={(e) => {
              e.currentTarget.src = '/images/doctors/default.png';
            }}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: `2px solid ${doctor.color}`
            }}
          />
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
              {doctor.name}
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px' }}>
              {doctor.specialty}
            </p>
          </div>
        </div>

        {/* Progress Steps */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '32px',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '0',
            right: '0',
            height: '2px',
            background: 'rgba(255,255,255,0.1)',
            zIndex: 0
          }} />
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '0',
            height: '2px',
            background: doctor.color,
            width: `${((step - 1) / 2) * 100}%`,
            zIndex: 1,
            transition: 'width 0.3s ease'
          }} />
          
          {['Select Date & Time', 'Choose Type', 'Confirm'].map((label, index) => (
            <div key={index} style={{ textAlign: 'center', zIndex: 2 }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: step > index + 1 ? doctor.color : 'rgba(255,255,255,0.1)',
                border: `2px solid ${step > index + 1 ? doctor.color : 'rgba(255,255,255,0.2)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 8px',
                color: step > index + 1 ? 'white' : '#64748B',
                fontSize: '14px',
                fontWeight: '600'
              }}>
                {step > index + 1 ? <Check size={16} /> : index + 1}
              </div>
              <p style={{ fontSize: '12px', color: step > index + 1 ? doctor.color : '#64748B' }}>
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Step Content */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '24px' }}>
              Select Date & Time
            </h2>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '14px', color: '#64748B', marginBottom: '8px', display: 'block' }}>
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  color: '#F1F5F9',
                  fontSize: '16px'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '14px', color: '#64748B', marginBottom: '8px', display: 'block' }}>
                Available Time Slots
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedSlot(time)}
                    style={{
                      background: selectedSlot === time 
                        ? `${doctor.color}25` 
                        : 'rgba(255,255,255,0.05)',
                      border: selectedSlot === time 
                        ? `1px solid ${doctor.color}40` 
                        : '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      padding: '12px',
                      fontSize: '14px',
                      color: selectedSlot === time ? doctor.color : '#94A3B8',
                      cursor: 'pointer'
                    }}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
            
            <button
              onClick={() => setStep(2)}
              disabled={!selectedDate || !selectedSlot}
              style={{
                background: selectedDate && selectedSlot 
                  ? `linear-gradient(135deg, ${doctor.color}25, ${doctor.color}15)` 
                  : 'rgba(255,255,255,0.05)',
                border: selectedDate && selectedSlot 
                  ? `1px solid ${doctor.color}40` 
                  : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '16px',
                fontWeight: '600',
                color: selectedDate && selectedSlot ? doctor.color : '#64748B',
                cursor: selectedDate && selectedSlot ? 'pointer' : 'not-allowed',
                width: '100%'
              }}
            >
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '24px' }}>
              Consultation Type
            </h2>
            
            <div style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
              <button
                onClick={() => setAppointmentType('video')}
                style={{
                  background: appointmentType === 'video' 
                    ? `${doctor.color}25` 
                    : 'rgba(255,255,255,0.05)',
                  border: appointmentType === 'video' 
                    ? `1px solid ${doctor.color}40` 
                    : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: appointmentType === 'video' ? doctor.color : 'rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Video size={24} style={{ color: appointmentType === 'video' ? 'white' : '#94A3B8' }} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
                    Video Consultation
                  </h3>
                  <p style={{ fontSize: '14px', color: '#94A3B8' }}>
                    Face-to-face video call with the doctor
                  </p>
                </div>
              </button>
              
              <button
                onClick={() => setAppointmentType('phone')}
                style={{
                  background: appointmentType === 'phone' 
                    ? `${doctor.color}25` 
                    : 'rgba(255,255,255,0.05)',
                  border: appointmentType === 'phone' 
                    ? `1px solid ${doctor.color}40` 
                    : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: appointmentType === 'phone' ? doctor.color : 'rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Phone size={24} style={{ color: appointmentType === 'phone' ? 'white' : '#94A3B8' }} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
                    Phone Consultation
                  </h3>
                  <p style={{ fontSize: '14px', color: '#94A3B8' }}>
                    Audio call with the doctor
                  </p>
                </div>
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setStep(1)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                style={{
                  background: `linear-gradient(135deg, ${doctor.color}25, ${doctor.color}15)`,
                  border: `1px solid ${doctor.color}40`,
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: doctor.color,
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '24px' }}>
              Confirm Appointment
            </h2>
            
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ color: '#64748B' }}>Doctor:</span>
                <span style={{ fontWeight: '600' }}>{doctor.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ color: '#64748B' }}>Date:</span>
                <span style={{ fontWeight: '600' }}>{selectedDate}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ color: '#64748B' }}>Time:</span>
                <span style={{ fontWeight: '600' }}>{selectedSlot}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ color: '#64748B' }}>Type:</span>
                <span style={{ fontWeight: '600' }}>
                  {appointmentType === 'video' ? 'Video Consultation' : 'Phone Consultation'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Fee:</span>
                <span style={{ fontWeight: '600', color: doctor.color }}>$150</span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setStep(2)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                Back
              </button>
              <button
                onClick={handleConfirm}
                style={{
                  background: `linear-gradient(135deg, ${doctor.color}, ${doctor.color}CC)`,
                  border: `1px solid ${doctor.color}40`,
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: 'white',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                Confirm Appointment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointmentPage;
