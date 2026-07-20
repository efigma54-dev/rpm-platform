import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Clock, Star } from 'lucide-react';

const SpecialtyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const specialties: Record<string, any> = {
    cardiology: {
      name: 'Cardiology',
      description: 'Heart and vascular care',
      doctors: 8,
      avgRating: 4.8,
      waitTime: '2-3 days',
      color: '#EF4444'
    },
    neurology: {
      name: 'Neurology',
      description: 'Brain and nervous system',
      doctors: 6,
      avgRating: 4.9,
      waitTime: '3-5 days',
      color: '#7C5CFC'
    }
  };

  const specialty = specialties[id || 'cardiology'];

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
          
          <h1 style={{ fontSize: '48px', fontWeight: '700', marginBottom: '16px' }}>
            {specialty.name}
          </h1>
          <p style={{ fontSize: '18px', color: '#94A3B8', maxWidth: '600px' }}>
            {specialty.description}
          </p>
        </div>
      </div>

      <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px',
          marginBottom: '40px'
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px',
            padding: '24px',
            textAlign: 'center'
          }}>
            <Users size={32} style={{ color: specialty.color, marginBottom: '12px' }} />
            <h3 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
              {specialty.doctors}
            </h3>
            <p style={{ fontSize: '14px', color: '#94A3B8' }}>Specialists</p>
          </div>
          
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px',
            padding: '24px',
            textAlign: 'center'
          }}>
            <Star size={32} style={{ color: '#F59E0B', marginBottom: '12px' }} />
            <h3 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
              {specialty.avgRating}
            </h3>
            <p style={{ fontSize: '14px', color: '#94A3B8' }}>Average Rating</p>
          </div>
          
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px',
            padding: '24px',
            textAlign: 'center'
          }}>
            <Clock size={32} style={{ color: '#10D9A4', marginBottom: '12px' }} />
            <h3 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
              {specialty.waitTime}
            </h3>
            <p style={{ fontSize: '14px', color: '#94A3B8' }}>Wait Time</p>
          </div>
        </div>

        <h2 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '24px' }}>
          Top {specialty.name} Specialists
        </h2>
        
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#94A3B8', fontSize: '16px' }}>
            Browse our specialists to find the right doctor for you.
          </p>
          <button
            onClick={() => navigate('/specialists')}
            style={{
              background: `linear-gradient(135deg, ${specialty.color}25, ${specialty.color}15)`,
              border: `1px solid ${specialty.color}40`,
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '600',
              color: specialty.color,
              cursor: 'pointer',
              marginTop: '16px'
            }}
          >
            View All Specialists
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpecialtyPage;
