import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, User, Mail, Phone, MapPin, Calendar, Shield, ArrowLeft, Eye, EyeOff, CheckCircle, Activity, Droplets, Thermometer } from 'lucide-react';

const PatientSignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    bloodType: '',
    allergies: '',
    medications: '',
    medicalHistory: '',
    preferredDoctor: '',
    insuranceProvider: '',
    insuranceNumber: '',
    privacyConsent: false,
    termsConsent: false
  });

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];
  const insuranceProviders = [
    'Blue Cross Blue Shield', 'Aetna', 'Cigna', 'UnitedHealthcare',
    'Humana', 'Kaiser Permanente', 'Medicare', 'Medicaid', 'Private Insurance', 'Self-Pay'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle patient signup logic here
    navigate('/patient-dashboard');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#06060A',
      color: '#F1F5F9',
      fontFamily: "'DM Sans', sans-serif",
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 30% 30%, rgba(239,68,68,0.1) 0%, transparent 50%)',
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
        <button
          onClick={() => navigate('/role-selection')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'none',
            border: 'none',
            color: '#94A3B8',
            cursor: 'pointer',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#F1F5F9'}
          onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
        >
          <ArrowLeft size={20} />
          Back to Role Selection
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Heart size={20} style={{ color: '#EF4444' }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9' }}>MediPulse</span>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        maxWidth: 800,
        margin: '0 auto',
        padding: '40px 32px'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            background: 'linear-gradient(135deg, #EF4444, #F87171)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px'
          }}>
            <Heart size={40} color="white" />
          </div>
          
          <h1 style={{
            fontSize: 'clamp(28px, 4vw, 36px)',
            fontWeight: 800,
            marginBottom: 16,
            lineHeight: 1.1
          }}>
            Patient Registration
          </h1>
          
          <p style={{
            fontSize: 16,
            color: '#94A3B8',
            maxWidth: 500,
            margin: '0 auto',
            lineHeight: 1.6
          }}>
            Take control of your health with AI-powered monitoring and personalized care
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Personal Information */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: 24
          }}>
            <h3 style={{
              fontSize: 18,
              fontWeight: 600,
              color: '#F1F5F9',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <User size={20} style={{ color: '#EF4444' }} />
              Personal Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  First Name
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  placeholder="Enter your first name"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Last Name
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  placeholder="Enter your last name"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  <Mail size={16} style={{ display: 'inline', marginRight: 4 }} />
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  placeholder="patient@email.com"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  <Phone size={16} style={{ display: 'inline', marginRight: 4 }} />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  placeholder="+1 (555) 123-4567"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  <Calendar size={16} style={{ display: 'inline', marginRight: 4 }} />
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  required
                >
                  <option value="">Select gender</option>
                  {genders.map(gender => (
                    <option key={gender} value={gender}>{gender}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Blood Type
                </label>
                <select
                  value={formData.bloodType}
                  onChange={(e) => setFormData(prev => ({ ...prev, bloodType: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  required
                >
                  <option value="">Select blood type</option>
                  {bloodTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                <MapPin size={16} style={{ display: 'inline', marginRight: 4 }} />
                Address
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  padding: '12px 16px',
                  fontSize: 14,
                  color: '#F1F5F9',
                  outline: 'none'
                }}
                placeholder="123 Main St, City, State 12345"
                required
              />
            </div>
          </div>

          {/* Medical Information */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: 24
          }}>
            <h3 style={{
              fontSize: 18,
              fontWeight: 600,
              color: '#F1F5F9',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <Activity size={20} style={{ color: '#EF4444' }} />
              Medical Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Emergency Contact Name
                </label>
                <input
                  type="text"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData(prev => ({ ...prev, emergencyContact: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  placeholder="Emergency contact name"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Emergency Contact Phone
                </label>
                <input
                  type="tel"
                  value={formData.emergencyPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, emergencyPhone: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  placeholder="+1 (555) 987-6543"
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                Allergies
              </label>
              <textarea
                value={formData.allergies}
                onChange={(e) => setFormData(prev => ({ ...prev, allergies: e.target.value }))}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  padding: '12px 16px',
                  fontSize: 14,
                  color: '#F1F5F9',
                  outline: 'none',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="List any known allergies (medications, food, environmental, etc.)"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                Current Medications
              </label>
              <textarea
                value={formData.medications}
                onChange={(e) => setFormData(prev => ({ ...prev, medications: e.target.value }))}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  padding: '12px 16px',
                  fontSize: 14,
                  color: '#F1F5F9',
                  outline: 'none',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="List current medications and dosages"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                Medical History
              </label>
              <textarea
                value={formData.medicalHistory}
                onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  padding: '12px 16px',
                  fontSize: 14,
                  color: '#F1F5F9',
                  outline: 'none',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="Previous surgeries, chronic conditions, family history, etc."
              />
            </div>
          </div>

          {/* Insurance Information */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: 24
          }}>
            <h3 style={{
              fontSize: 18,
              fontWeight: 600,
              color: '#F1F5F9',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <Shield size={20} style={{ color: '#EF4444' }} />
              Insurance Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Insurance Provider
                </label>
                <select
                  value={formData.insuranceProvider}
                  onChange={(e) => setFormData(prev => ({ ...prev, insuranceProvider: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                >
                  <option value="">Select insurance provider</option>
                  {insuranceProviders.map(provider => (
                    <option key={provider} value={provider}>{provider}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Insurance Number
                </label>
                <input
                  type="text"
                  value={formData.insuranceNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, insuranceNumber: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 14,
                    color: '#F1F5F9',
                    outline: 'none'
                  }}
                  placeholder="Insurance policy number"
                />
              </div>
            </div>
          </div>

          {/* Security */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: 24
          }}>
            <h3 style={{
              fontSize: 18,
              fontWeight: 600,
              color: '#F1F5F9',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <Shield size={20} style={{ color: '#EF4444' }} />
              Security Settings
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    style={{
                      width: '100%',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      padding: '12px 16px',
                      fontSize: 14,
                      color: '#F1F5F9',
                      outline: 'none',
                      paddingRight: '40px'
                    }}
                    placeholder="Create a strong password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#94A3B8',
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Confirm Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    style={{
                      width: '100%',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      padding: '12px 16px',
                      fontSize: 14,
                      color: '#F1F5F9',
                      outline: 'none',
                      paddingRight: '40px'
                    }}
                    placeholder="Confirm your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#94A3B8',
                      cursor: 'pointer'
                    }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Terms and Submit */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, fontSize: 14, color: '#94A3B8' }}>
              <input 
                type="checkbox" 
                checked={formData.privacyConsent}
                onChange={(e) => setFormData(prev => ({ ...prev, privacyConsent: e.target.checked }))}
                required 
                style={{ width: 16, height: 16, marginTop: 2 }} 
              />
              <span>
                I consent to the collection and processing of my personal health information as described in the{' '}
                <a href="#" style={{ color: '#EF4444', textDecoration: 'none' }}>Privacy Policy</a>
              </span>
            </label>

            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, fontSize: 14, color: '#94A3B8' }}>
              <input 
                type="checkbox" 
                checked={formData.termsConsent}
                onChange={(e) => setFormData(prev => ({ ...prev, termsConsent: e.target.checked }))}
                required 
                style={{ width: 16, height: 16, marginTop: 2 }} 
              />
              <span>
                I agree to the <a href="#" style={{ color: '#EF4444', textDecoration: 'none' }}>Terms of Service</a> and{' '}
                <a href="#" style={{ color: '#EF4444', textDecoration: 'none' }}>Telehealth Consent</a>
              </span>
            </label>

            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #EF4444, #F87171)',
                border: 'none',
                color: 'white',
                padding: '16px 32px',
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(239,68,68,0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <CheckCircle size={20} />
              Create Patient Account
            </button>
          </div>
        </form>

        {/* Sign In Link */}
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <p style={{ fontSize: 14, color: '#94A3B8' }}>
            Already have an account?{' '}
            <a
              href="/signin"
              style={{ color: '#EF4444', textDecoration: 'none', fontWeight: 600 }}
            >
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PatientSignupPage;
