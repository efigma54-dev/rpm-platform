import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, User, Mail, Phone, MapPin, Briefcase, Shield, ArrowLeft, Eye, EyeOff, CheckCircle, Clock, Building, Users } from 'lucide-react';

const NurseSignupPage: React.FC = () => {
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
    department: '',
    licenseNumber: '',
    hospital: '',
    experience: '',
    qualifications: '',
    shiftType: '',
    availableDays: [] as string[],
    availableTime: '',
    certifications: '',
    bio: ''
  });

  const departments = [
    'Emergency Room', 'Intensive Care Unit (ICU)', 'Pediatrics', 'Maternity',
    'Surgery', 'Cardiology', 'Oncology', 'Neurology', 'Orthopedics', 'General Ward'
  ];

  const hospitals = [
    'Mount Sinai Hospital', 'Mayo Clinic', 'Cleveland Clinic', 'Johns Hopkins',
    'Massachusetts General', 'UCLA Medical Center', 'Stanford Health Care',
    'New York-Presbyterian', 'Brigham and Women\'s', 'UCSF Medical Center'
  ];

  const shiftTypes = [
    'Day Shift (7AM - 7PM)', 'Night Shift (7PM - 7AM)', 'Rotating Shift',
    'Flexible Shift', '12-Hour Shift', '8-Hour Shift'
  ];

  const timeSlots = [
    '6:00 AM - 2:00 PM', '2:00 PM - 10:00 PM', '10:00 PM - 6:00 AM',
    '7:00 AM - 3:00 PM', '3:00 PM - 11:00 PM', '11:00 PM - 7:00 AM'
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle nurse signup logic here
    navigate('/nurse-dashboard');
  };

  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter(d => d !== day)
        : [...prev.availableDays, day]
    }));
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
        background: 'radial-gradient(circle at 30% 30%, rgba(16,217,164,0.1) 0%, transparent 50%)',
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
          <Activity size={20} style={{ color: '#10D9A4' }} />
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
            background: 'linear-gradient(135deg, #10D9A4, #34D399)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px'
          }}>
            <Activity size={40} color="white" />
          </div>

          <h1 style={{
            fontSize: 'clamp(28px, 4vw, 36px)',
            fontWeight: 800,
            marginBottom: 16,
            lineHeight: 1.1
          }}>
            Nurse Registration
          </h1>

          <p style={{
            fontSize: 16,
            color: '#94A3B8',
            maxWidth: 500,
            margin: '0 auto',
            lineHeight: 1.6
          }}>
            Join our healthcare team and provide exceptional patient care with advanced monitoring tools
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
              <User size={20} style={{ color: '#10D9A4' }} />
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
                  placeholder="nurse@hospital.com"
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
          </div>

          {/* Professional Information */}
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
              <Briefcase size={20} style={{ color: '#10D9A4' }} />
              Professional Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Department
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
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
                  <option value="">Select department</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Nursing License Number
                </label>
                <input
                  type="text"
                  value={formData.licenseNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, licenseNumber: e.target.value }))}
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
                  placeholder="RN-123456"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  <Building size={16} style={{ display: 'inline', marginRight: 4 }} />
                  Hospital/Clinic
                </label>
                <select
                  value={formData.hospital}
                  onChange={(e) => setFormData(prev => ({ ...prev, hospital: e.target.value }))}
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
                  <option value="">Select hospital</option>
                  {hospitals.map(hospital => (
                    <option key={hospital} value={hospital}>{hospital}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                  Years of Experience
                </label>
                <input
                  type="number"
                  value={formData.experience}
                  onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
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
                  placeholder="3"
                  min="1"
                  max="40"
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                Shift Type
              </label>
              <select
                value={formData.shiftType}
                onChange={(e) => setFormData(prev => ({ ...prev, shiftType: e.target.value }))}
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
                <option value="">Select shift type</option>
                {shiftTypes.map(shift => (
                  <option key={shift} value={shift}>{shift}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                Certifications
              </label>
              <textarea
                value={formData.certifications}
                onChange={(e) => setFormData(prev => ({ ...prev, certifications: e.target.value }))}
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
                placeholder="BLS, ACLS, PALS, Specialty certifications, etc."
                required
              />
            </div>
          </div>

          {/* Availability */}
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
              <Clock size={20} style={{ color: '#10D9A4' }} />
              Availability
            </h3>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 12 }}>
                Available Days
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
                {daysOfWeek.map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    style={{
                      background: formData.availableDays.includes(day) ? '#10D9A4' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${formData.availableDays.includes(day) ? '#10D9A4' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: 8,
                      padding: '8px 12px',
                      fontSize: 13,
                      color: formData.availableDays.includes(day) ? 'white' : '#94A3B8',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, color: '#94A3B8', marginBottom: 8 }}>
                Preferred Time Slots
              </label>
              <select
                value={formData.availableTime}
                onChange={(e) => setFormData(prev => ({ ...prev, availableTime: e.target.value }))}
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
                <option value="">Select time slot</option>
                {timeSlots.map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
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
              <Shield size={20} style={{ color: '#10D9A4' }} />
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
            <label style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: '#94A3B8' }}>
              <input type="checkbox" required style={{ width: 16, height: 16 }} />
              <span>
                I agree to the <a href="#" style={{ color: '#10D9A4', textDecoration: 'none' }}>Terms of Service</a> and{' '}
                <a href="#" style={{ color: '#10D9A4', textDecoration: 'none' }}>Privacy Policy</a>
              </span>
            </label>

            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #10D9A4, #34D399)',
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
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(16,217,164,0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <CheckCircle size={20} />
              Create Nurse Account
            </button>
          </div>
        </form>

        {/* Sign In Link */}
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <p style={{ fontSize: 14, color: '#94A3B8' }}>
            Already have an account?{' '}
            <a
              href="/signin"
              style={{ color: '#10D9A4', textDecoration: 'none', fontWeight: 600 }}
            >
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default NurseSignupPage;
