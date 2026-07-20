import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Stethoscope, Activity, ArrowRight, Shield, Brain, Heart } from 'lucide-react';

const RoleSelectionPage: React.FC = () => {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'doctor',
      title: 'Healthcare Provider',
      subtitle: 'Doctors & Medical Staff',
      description: 'Monitor patients, review vitals, manage appointments, and access AI-powered insights.',
      icon: Stethoscope,
      color: '#7C5CFC',
      features: ['Patient monitoring', 'AI diagnostics', 'Appointment management', 'Medical records'],
      gradient: 'linear-gradient(135deg, #7C5CFC, #8B6BFF)',
      signupPath: '/signup/doctor'
    },
    {
      id: 'nurse',
      title: 'Nursing Staff',
      subtitle: 'Nurses & Caregivers',
      description: 'Provide patient care, monitor vitals, update records, and coordinate with medical team.',
      icon: Activity,
      color: '#10D9A4',
      features: ['Real-time monitoring', 'Patient care tracking', 'Medication management', 'Team coordination'],
      gradient: 'linear-gradient(135deg, #10D9A4, #34D399)',
      signupPath: '/signup/nurse'
    },
    {
      id: 'patient',
      title: 'Patient',
      subtitle: 'Individual Health Monitoring',
      description: 'Track your health metrics, view medical records, book appointments, and communicate with providers.',
      icon: Heart,
      color: '#EF4444',
      features: ['Personal health tracking', 'Appointment booking', 'Medical records access', 'Direct messaging'],
      gradient: 'linear-gradient(135deg, #EF4444, #F87171)',
      signupPath: '/signup/patient'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#06060A',
      color: '#F1F5F9',
      fontFamily: "'DM Sans', sans-serif",
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Elements */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 20% 20%, rgba(124,92,252,0.1) 0%, transparent 50%)',
        zIndex: 0
      }} />
      
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 80% 80%, rgba(16,217,164,0.08) 0%, transparent 50%)',
        zIndex: 0
      }} />

      {/* Navigation */}
      <nav style={{
        position: 'relative',
        zIndex: 10,
        padding: '20px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: '#7C5CFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Brain size={20} color="white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#F1F5F9' }}>MediPulse</span>
        </div>
        
        <div style={{ display: 'flex', gap: 16 }}>
          <button
            onClick={() => navigate('/signin')}
            style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#F1F5F9',
              padding: '10px 20px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'none';
            }}
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        maxWidth: 1200,
        margin: '0 auto',
        padding: '60px 32px',
        textAlign: 'center'
      }}>
        {/* Header */}
        <div style={{ marginBottom: 60 }}>
          <h1 style={{
            fontSize: 'clamp(32px, 5vw, 48px)',
            fontWeight: 800,
            marginBottom: 16,
            lineHeight: 1.1,
            letterSpacing: '-0.02em'
          }}>
            Join MediPulse as a
            <span style={{ background: 'linear-gradient(135deg, #7C5CFC, #10D9A4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {' '}Healthcare Professional
            </span>
          </h1>
          <p style={{
            fontSize: 18,
            color: '#94A3B8',
            maxWidth: 600,
            margin: '0 auto',
            lineHeight: 1.6
          }}>
            Choose your role to get started with personalized healthcare monitoring and management tools
          </p>
        </div>

        {/* Role Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 32,
          marginBottom: 60
        }}>
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.id}
                onClick={() => navigate(role.signupPath)}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 20,
                  padding: 32,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = `0 25px 50px ${role.color}25`;
                  e.currentTarget.style.borderColor = `${role.color}40`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                }}
              >
                {/* Gradient Overlay */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: role.gradient
                }} />

                {/* Icon */}
                <div style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  background: `${role.color}15`,
                  border: `2px solid ${role.color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 24px'
                }}>
                  <Icon size={32} style={{ color: role.color }} />
                </div>

                {/* Content */}
                <h3 style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: '#F1F5F9',
                  marginBottom: 8
                }}>
                  {role.title}
                </h3>
                
                <p style={{
                  fontSize: 14,
                  color: role.color,
                  fontWeight: 600,
                  marginBottom: 16
                }}>
                  {role.subtitle}
                </p>

                <p style={{
                  fontSize: 14,
                  color: '#94A3B8',
                  lineHeight: 1.6,
                  marginBottom: 24
                }}>
                  {role.description}
                </p>

                {/* Features */}
                <div style={{ marginBottom: 24 }}>
                  {role.features.map((feature, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 8,
                        fontSize: 13,
                        color: '#64748B'
                      }}
                    >
                      <div style={{
                        width: '4px',
                        height: '4px',
                        borderRadius: '50%',
                        background: role.color
                      }} />
                      {feature}
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  style={{
                    width: '100%',
                    background: role.gradient,
                    border: 'none',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.02)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  Get Started
                  <ArrowRight size={16} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Info */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 32,
          fontSize: 13,
          color: '#64748B'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={16} style={{ color: '#10D9A4' }} />
            HIPAA Compliant
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={16} style={{ color: '#7C5CFC' }} />
            10,000+ Healthcare Professionals
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Heart size={16} style={{ color: '#EF4444' }} />
            24/7 Support
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;
