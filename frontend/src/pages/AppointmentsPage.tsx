/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User, Video, Phone } from 'lucide-react';

const AppointmentsPage: React.FC = () => {
  const navigate = useNavigate();

  const appointments = [
    {
      id: 1,
      doctor: 'Dr. Aisha Mehta',
      specialty: 'Cardiologist',
      date: '2026-05-15',
      time: '10:00 AM',
      type: 'video',
      status: 'upcoming',
      photo: '/images/doctors/aisha.png'
    },
    {
      id: 2,
      doctor: 'Dr. Rahul Nair',
      specialty: 'Neurologist',
      date: '2026-05-12',
      time: '2:30 PM',
      type: 'phone',
      status: 'upcoming',
      photo: '/images/doctors/rahul.png'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#06060A', color: '#F1F5F9' }}>
      <div style={{ 
        padding: '80px 20px 40px',
        background: 'linear-gradient(135deg, #06060A 0%, #0A0A0F 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <button
            onClick={() => navigate('/')}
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
            Back to Home
          </button>
          
          <h1 style={{ fontSize: '48px', fontWeight: '700', marginBottom: '16px' }}>
            My Appointments
          </h1>
          <p style={{ fontSize: '18px', color: '#94A3B8' }}>
            Manage your upcoming and past appointments
          </p>
        </div>
      </div>

      <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gap: '24px' }}>
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '20px',
                padding: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '20px'
              }}
            >
              <img
                src={appointment.photo}
                alt={appointment.doctor}
                onError={(e) => {
                  e.currentTarget.src = '/images/doctors/default.png';
                }}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
              
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                  {appointment.doctor}
                </h3>
                <p style={{ color: '#94A3B8', fontSize: '14px', marginBottom: '8px' }}>
                  {appointment.specialty}
                </p>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                    <Calendar size={14} />
                    <span style={{ fontSize: '12px' }}>{appointment.date}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                    <Clock size={14} />
                    <span style={{ fontSize: '12px' }}>{appointment.time}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                    {appointment.type === 'video' ? <Video size={14} /> : <Phone size={14} />}
                    <span style={{ fontSize: '12px' }}>{appointment.type === 'video' ? 'Video Call' : 'Phone Call'}</span>
                  </div>
                </div>
              </div>
              
              <button
                style={{
                  background: 'linear-gradient(135deg, #7C5CFC25, #7C5CFC15)',
                  border: '1px solid #7C5CFC40',
                  borderRadius: '12px',
                  padding: '12px 24px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#7C5CFC',
                  cursor: 'pointer'
                }}
              >
                Join Call
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AppointmentsPage;
