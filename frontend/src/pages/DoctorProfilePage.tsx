/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, Clock, Phone, Video, Calendar, Award } from 'lucide-react';

const DoctorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const doctors: Record<string, any> = {
    '1': {
      name: 'Dr. Aisha Mehta',
      specialty: 'Cardiologist',
      exp: 14,
      reviews: 142,
      rating: 4.8,
      photo: '/images/doctors/aisha.png',
      location: 'New York, NY',
      education: 'Harvard Medical School',
      hospital: 'Mount Sinai Hospital',
      languages: ['English', 'Hindi', 'Spanish'],
      expertise: ['Heart Disease', 'Cardiac Imaging', 'Preventive Cardiology'],
      color: '#EF4444'
    },
    '2': {
      name: 'Dr. Rahul Nair',
      specialty: 'Neurologist',
      exp: 11,
      reviews: 98,
      rating: 4.9,
      photo: '/images/doctors/rahul.png',
      location: 'Boston, MA',
      education: 'Johns Hopkins University',
      hospital: 'Massachusetts General Hospital',
      languages: ['English', 'Hindi', 'Tamil'],
      expertise: ['Stroke', 'Epilepsy', 'Movement Disorders'],
      color: '#7C5CFC'
    },
    '3': {
      name: 'Dr. Priya Sharma',
      specialty: 'Ophthalmologist',
      exp: 9,
      reviews: 87,
      rating: 4.7,
      photo: '/images/doctors/priya.png',
      location: 'San Francisco, CA',
      education: 'Stanford University School of Medicine',
      hospital: 'UCSF Medical Center',
      languages: ['English', 'Hindi', 'Spanish'],
      expertise: ['Cataract Surgery', 'Glaucoma Management', 'Laser Eye Surgery'],
      color: '#3B82F6'
    },
    '4': {
      name: 'Dr. James Okafor',
      specialty: 'Pulmonologist',
      exp: 16,
      reviews: 203,
      rating: 5.0,
      photo: '/images/doctors/james.png',
      location: 'Chicago, IL',
      education: 'Perelman School of Medicine at UPenn',
      hospital: 'Northwestern Memorial Hospital',
      languages: ['English', 'Igbo', 'Spanish'],
      expertise: ['Asthma Care', 'COPD Therapy', 'Sleep Apnea Treatment'],
      color: '#10D9A4'
    }
  };

  const doctor = doctors[id || '1'];

  return (
    <div style={{ minHeight: '100vh', background: '#06060A', color: '#F1F5F9' }}>
      <div style={{ 
        padding: '80px 20px 40px',
        background: 'linear-gradient(135deg, #06060A 0%, #0A0A0F 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <button
            onClick={() => navigate('/specialists')}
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
            Back to Specialists
          </button>
          
          <div style={{ display: 'flex', gap: '40px', alignItems: 'start', flexWrap: 'wrap' }}>
            <div>
              <img
                src={doctor.photo}
                alt={doctor.name}
                onError={(e) => {
                  e.currentTarget.src = '/images/doctors/default.png';
                }}
                style={{
                  width: '200px',
                  height: '200px',
                  borderRadius: '20px',
                  objectFit: 'cover',
                  border: `4px solid ${doctor.color}`,
                  boxShadow: `0 0 30px ${doctor.color}30`
                }}
              />
            </div>
            
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h1 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '8px' }}>
                {doctor.name}
              </h1>
              <p style={{ fontSize: '18px', color: doctor.color, marginBottom: '16px' }}>
                {doctor.specialty}
              </p>
              
              <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={16} style={{ color: '#F59E0B', fill: '#F59E0B' }} />
                  <span style={{ color: '#F59E0B' }}>{doctor.rating}</span>
                  <span style={{ color: '#64748B' }}>({doctor.reviews} reviews)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                  <Clock size={16} />
                  <span>{doctor.exp} years exp</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                  <MapPin size={16} />
                  <span>{doctor.location}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                  <Award size={16} />
                  <span>{doctor.hospital}</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => navigate(`/book-appointment?doctor=${id}`)}
                  style={{
                    background: `linear-gradient(135deg, ${doctor.color}25, ${doctor.color}15)`,
                    border: `1px solid ${doctor.color}40`,
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: doctor.color,
                    cursor: 'pointer'
                  }}
                >
                  Book Appointment
                </button>
                <button
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#94A3B8',
                    cursor: 'pointer'
                  }}
                >
                  <Video size={16} style={{ marginRight: '8px' }} />
                  Video Consult
                </button>
                <button
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#94A3B8',
                    cursor: 'pointer'
                  }}
                >
                  <Phone size={16} style={{ marginRight: '8px' }} />
                  Phone Consult
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px' }}>About</h2>
            <p style={{ color: '#94A3B8', lineHeight: 1.6, marginBottom: '16px' }}>
              Dr. {doctor.name.split(' ').pop()} is a highly experienced {doctor.specialty.toLowerCase()} with 
              {doctor.exp} years of practice. They are dedicated to providing exceptional patient care 
              and utilizing the latest medical technologies.
            </p>
            
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>Education</h3>
            <p style={{ color: '#94A3B8', marginBottom: '16px' }}>
              {doctor.education}
            </p>
            
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>Languages</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {doctor.languages.map((lang: string, index: number) => (
                <span
                  key={index}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '20px',
                    padding: '4px 12px',
                    fontSize: '12px',
                    color: '#94A3B8'
                  }}
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
          
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px' }}>Expertise</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {doctor.expertise.map((exp: string, index: number) => (
                <div
                  key={index}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '12px',
                    padding: '16px'
                  }}
                >
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
                    {exp}
                  </h4>
                  <p style={{ fontSize: '14px', color: '#94A3B8' }}>
                    Specialized treatment and management of {exp.toLowerCase()}.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px' }}>Available Times</h2>
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px',
            padding: '24px',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {['Mon 10AM', 'Tue 2PM', 'Wed 10AM', 'Thu 3PM', 'Fri 11AM', 'Sat 9AM'].map((time, index) => (
                <button
                  key={index}
                  onClick={() => navigate(`/book-appointment?doctor=${id}&time=${time}`)}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '14px',
                    color: '#94A3B8',
                    cursor: 'pointer'
                  }}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfilePage;
