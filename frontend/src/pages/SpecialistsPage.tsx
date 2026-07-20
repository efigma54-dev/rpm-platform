import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Filter, Star, Clock, MapPin } from 'lucide-react';

const SpecialistsPage: React.FC = () => {
  const navigate = useNavigate();

  const doctors = [
    {
      id: 1,
      name: 'Dr. Aisha Mehta',
      specialty: 'Cardiologist',
      exp: 14,
      reviews: 142,
      rating: 4.8,
      photo: '/images/doctors/aisha.png',
      location: 'New York, NY',
      availability: 'Available Today',
      color: '#EF4444'
    },
    {
      id: 2,
      name: 'Dr. Rahul Nair',
      specialty: 'Neurologist',
      exp: 11,
      reviews: 98,
      rating: 4.9,
      photo: '/images/doctors/rahul.png',
      location: 'Boston, MA',
      availability: 'Available Tomorrow',
      color: '#7C5CFC'
    },
    {
      id: 3,
      name: 'Dr. Priya Sharma',
      specialty: 'Ophthalmologist',
      exp: 9,
      reviews: 87,
      rating: 4.7,
      photo: '/images/doctors/priya.png',
      location: 'San Francisco, CA',
      availability: 'Available Today',
      color: '#3B82F6'
    },
    {
      id: 4,
      name: 'Dr. James Okafor',
      specialty: 'Pulmonologist',
      exp: 16,
      reviews: 203,
      rating: 4.9,
      photo: '/images/doctors/james.png',
      location: 'Chicago, IL',
      availability: 'Available Today',
      color: '#10D9A4'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#06060A', color: '#F1F5F9' }}>
      {/* Header */}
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
            Medical Specialists
          </h1>
          <p style={{ fontSize: '18px', color: '#94A3B8', maxWidth: '600px' }}>
            Connect with our network of experienced healthcare professionals
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={{ 
        padding: '40px 20px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <div style={{ 
          display: 'flex',
          gap: '16px',
          marginBottom: '32px',
          flexWrap: 'wrap'
        }}>
          <div style={{
            flex: 1,
            minWidth: '300px',
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '12px 16px'
          }}>
            <Search size={20} style={{ color: '#64748B', marginRight: '12px' }} />
            <input
              type="text"
              placeholder="Search doctors, specialties..."
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#F1F5F9',
                fontSize: '16px'
              }}
            />
          </div>
          
          <button style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '12px 20px',
            color: '#94A3B8',
            cursor: 'pointer'
          }}>
            <Filter size={20} />
            Filters
          </button>
        </div>

        {/* Doctor Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '20px',
                padding: '24px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onClick={() => navigate(`/doctor/${doctor.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                <img
                  src={doctor.photo}
                  alt={doctor.name}
                  onError={(e) => {
                    e.currentTarget.src = '/images/doctors/default.png';
                  }}
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: `3px solid ${doctor.color}`,
                    marginRight: '16px'
                  }}
                />
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                    {doctor.name}
                  </h3>
                  <p style={{ color: '#94A3B8', fontSize: '14px', marginBottom: '4px' }}>
                    {doctor.specialty}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Star size={14} style={{ color: '#F59E0B', fill: '#F59E0B' }} />
                    <span style={{ fontSize: '14px', color: '#F59E0B' }}>
                      {doctor.rating}
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>
                      ({doctor.reviews} reviews)
                    </span>
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                  <MapPin size={14} />
                  <span style={{ fontSize: '12px' }}>{doctor.location}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748B' }}>
                  <Clock size={14} />
                  <span style={{ fontSize: '12px' }}>{doctor.exp} years</span>
                </div>
              </div>
              
              <div style={{
                background: 'rgba(16,217,164,0.1)',
                border: '1px solid rgba(16,217,164,0.2)',
                borderRadius: '20px',
                padding: '6px 12px',
                fontSize: '12px',
                color: '#10D9A4',
                fontWeight: '500',
                display: 'inline-block',
                marginBottom: '16px'
              }}>
                ✓ {doctor.availability}
              </div>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/book-appointment?doctor=${doctor.id}`);
                }}
                style={{
                  width: '100%',
                  background: `linear-gradient(135deg, ${doctor.color}25, ${doctor.color}15)`,
                  border: `1px solid ${doctor.color}40`,
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: doctor.color,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                Book Consultation
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SpecialistsPage;
