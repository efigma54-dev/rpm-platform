import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, Activity, Calendar, FileText, Settings, LogOut, Bell, Search,
  TrendingUp, Clock, AlertTriangle, CheckCircle, Phone, Mail, MapPin,
  Thermometer, Droplets, Brain, Shield, User, Pill, Stethoscope,
  BarChart3, Download, Plus, Filter, Eye, MessageCircle, Video
} from 'lucide-react';

const PatientDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [notifications, setNotifications] = useState(2);

  // Mock data
  const patientInfo = {
    name: 'Sarah Johnson',
    age: 45,
    bloodType: 'A+',
    emergencyContact: 'John Johnson',
    emergencyPhone: '+1 (555) 123-4567',
    primaryDoctor: 'Dr. James Anderson',
    lastVisit: '2 days ago',
    nextAppointment: 'Tomorrow, 10:30 AM'
  };

  const vitals = {
    heartRate: 72,
    bloodPressure: '120/80',
    temperature: 98.6,
    oxygenSaturation: 98,
    weight: 145,
    height: 165,
    bmi: 23.4
  };

  const recentVitals = [
    { date: 'Today, 9:00 AM', heartRate: 72, bp: '120/80', temp: 98.6, spo2: 98 },
    { date: 'Today, 6:00 AM', heartRate: 68, bp: '118/78', temp: 98.4, spo2: 97 },
    { date: 'Yesterday, 9:00 PM', heartRate: 75, bp: '122/82', temp: 98.7, spo2: 98 },
    { date: 'Yesterday, 6:00 PM', heartRate: 70, bp: '119/79', temp: 98.5, spo2: 97 },
    { date: 'Yesterday, 3:00 PM', heartRate: 73, bp: '121/81', temp: 98.6, spo2: 98 }
  ];

  const medications = [
    { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', time: '8:00 AM', nextDose: 'Tomorrow, 8:00 AM', remaining: 15 },
    { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', time: '8:00 AM, 8:00 PM', nextDose: 'Today, 8:00 PM', remaining: 28 },
    { name: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily', time: '9:00 PM', nextDose: 'Today, 9:00 PM', remaining: 22 }
  ];

  const appointments = [
    { date: 'Tomorrow', time: '10:30 AM', type: 'Follow-up Consultation', doctor: 'Dr. James Anderson', status: 'confirmed' },
    { date: 'Next Week', time: '2:00 PM', type: 'Cardiology Review', doctor: 'Dr. Sarah Chen', status: 'confirmed' },
    { date: 'Next Month', time: '11:00 AM', type: 'Annual Check-up', doctor: 'Dr. James Anderson', status: 'scheduled' }
  ];

  const alerts = [
    { type: 'reminder', message: 'Take Metformin medication', time: '30 min ago', action: 'Mark as taken' },
    { type: 'appointment', message: 'Appointment with Dr. Anderson tomorrow', time: '2 hours ago', action: 'View details' },
    { type: 'vitals', message: 'Blood pressure reading available', time: '4 hours ago', action: 'View chart' }
  ];

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'reminder': return '#F59E0B';
      case 'appointment': return '#7C5CFC';
      case 'vitals': return '#10D9A4';
      case 'critical': return '#EF4444';
      default: return '#64748B';
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#06060A',
      color: '#F1F5F9',
      fontFamily: "'DM Sans', sans-serif"
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #EF4444, #F87171)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Heart size={20} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Patient Portal</h1>
              <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>Welcome, {patientInfo.name}</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ position: 'relative' }}>
            <Bell size={20} style={{ color: '#94A3B8', cursor: 'pointer' }} />
            {notifications > 0 && (
              <div style={{
                position: 'absolute',
                top: '-8px',
                right: '-8px',
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: '#EF4444',
                color: 'white',
                fontSize: 10,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {notifications}
              </div>
            )}
          </div>
          <button
            onClick={() => navigate('/role-selection')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'none',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#94A3B8',
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        padding: '0 32px',
        display: 'flex',
        gap: 32
      }}>
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'vitals', label: 'Vitals', icon: Heart },
          { id: 'medications', label: 'Medications', icon: Pill },
          { id: 'appointments', label: 'Appointments', icon: Calendar },
          { id: 'records', label: 'Medical Records', icon: FileText },
          { id: 'consultation', label: 'Consultation', icon: Video }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: activeTab === tab.id ? 'rgba(239,68,68,0.1)' : 'transparent',
                border: 'none',
                color: activeTab === tab.id ? '#EF4444' : '#94A3B8',
                padding: '16px 0',
                borderBottom: activeTab === tab.id ? '2px solid #EF4444' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontSize: 14,
                fontWeight: 600
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <main style={{ padding: '32px' }}>
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {/* Patient Info Card */}
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 16,
              padding: 24
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #EF4444, #F87171)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: 24
                  }}>
                    {patientInfo.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h2 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 8px 0' }}>{patientInfo.name}</h2>
                    <div style={{ display: 'flex', gap: 16, fontSize: 14, color: '#94A3B8' }}>
                      <span>{patientInfo.age} years</span>
                      <span>Blood Type: {patientInfo.bloodType}</span>
                      <span>BMI: {vitals.bmi}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 16, fontSize: 14, color: '#94A3B8', marginTop: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Stethoscope size={14} />
                        <span>{patientInfo.primaryDoctor}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={14} />
                        <span>Next: {patientInfo.nextAppointment}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>Emergency Contact</div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{patientInfo.emergencyContact}</div>
                  <div style={{ fontSize: 12, color: '#EF4444' }}>{patientInfo.emergencyPhone}</div>
                </div>
              </div>
            </div>

            {/* Current Vitals */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 20
            }}>
              {[
                { label: 'Heart Rate', value: `${vitals.heartRate} bpm`, icon: Heart, color: '#EF4444', normal: '60-100' },
                { label: 'Blood Pressure', value: vitals.bloodPressure, icon: Activity, color: '#EF4444', normal: '120/80' },
                { label: 'Temperature', value: `${vitals.temperature}°F`, icon: Thermometer, color: '#F59E0B', normal: '97-99' },
                { label: 'Oxygen Saturation', value: `${vitals.oxygenSaturation}%`, icon: Droplets, color: '#3B82F6', normal: '95-100' }
              ].map((vital, index) => {
                const Icon = vital.icon;
                return (
                  <div
                    key={index}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 16,
                      padding: 20
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: `${vital.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Icon size={20} style={{ color: vital.color }} />
                      </div>
                      <div>
                        <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>{vital.label}</p>
                        <p style={{ fontSize: 20, fontWeight: 700, color: '#F1F5F9', margin: 0 }}>{vital.value}</p>
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#10D9A4' }}>Normal: {vital.normal}</div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: 20
            }}>
              {[
                { label: 'Book Appointment', icon: Calendar, color: '#7C5CFC', action: 'Schedule' },
                { label: 'Message Doctor', icon: MessageCircle, color: '#10D9A4', action: 'Chat' },
                { label: 'View Reports', icon: FileText, color: '#F59E0B', action: 'Download' },
                { label: 'Emergency', icon: AlertTriangle, color: '#EF4444', action: 'Call' }
              ].map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={index}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 16,
                      padding: 20,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: `${action.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={20} style={{ color: action.color }} />
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{action.label}</div>
                      <div style={{ fontSize: 12, color: '#94A3B8' }}>{action.action}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Recent Activity */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: 32
            }}>
              {/* Recent Vitals */}
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Recent Vitals</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {recentVitals.map((vital, index) => (
                    <div
                      key={index}
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 12,
                        padding: 16
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 12, color: '#64748B' }}>{vital.date}</span>
                        <button style={{
                          background: 'none',
                          border: '1px solid rgba(16,217,164,0.3)',
                          color: '#10D9A4',
                          padding: '4px 12px',
                          borderRadius: 6,
                          fontSize: 11,
                          cursor: 'pointer'
                        }}>
                          View Details
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, fontSize: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Heart size={12} style={{ color: '#EF4444' }} />
                          <span style={{ color: '#94A3B8' }}>HR:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{vital.heartRate}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Activity size={12} style={{ color: '#EF4444' }} />
                          <span style={{ color: '#94A3B8' }}>BP:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{vital.bp}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Thermometer size={12} style={{ color: '#F59E0B' }} />
                          <span style={{ color: '#94A3B8' }}>Temp:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{vital.temp}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Droplets size={12} style={{ color: '#3B82F6' }} />
                          <span style={{ color: '#94A3B8' }}>SpO2:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{vital.spo2}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Appointments */}
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Upcoming Appointments</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {appointments.map((apt, index) => (
                    <div
                      key={index}
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 12,
                        padding: 16
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <Calendar size={14} style={{ color: '#7C5CFC' }} />
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{apt.date}</span>
                        <span style={{ fontSize: 12, color: '#64748B' }}>{apt.time}</span>
                      </div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px 0' }}>{apt.type}</h4>
                      <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 8 }}>{apt.doctor}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: apt.status === 'confirmed' ? '#10D9A4' : '#F59E0B'
                        }} />
                        <span style={{ 
                          fontSize: 11, 
                          color: apt.status === 'confirmed' ? '#10D9A4' : '#F59E0B',
                          fontWeight: 600
                        }}>
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vitals' && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 24 }}>Vitals History</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {recentVitals.map((vital, index) => (
                <div
                  key={index}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 12,
                    padding: 20
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <span style={{ fontSize: 16, fontWeight: 600 }}>{vital.date}</span>
                    <button style={{
                      background: 'none',
                      border: '1px solid rgba(16,217,164,0.3)',
                      color: '#10D9A4',
                      padding: '6px 16px',
                      borderRadius: 6,
                      fontSize: 12,
                      cursor: 'pointer'
                    }}>
                      View Chart
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: 'rgba(239,68,68,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Heart size={20} style={{ color: '#EF4444' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: '#94A3B8' }}>Heart Rate</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9' }}>{vital.heartRate} bpm</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: 'rgba(239,68,68,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Activity size={20} style={{ color: '#EF4444' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: '#94A3B8' }}>Blood Pressure</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9' }}>{vital.bp}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: 'rgba(245,158,11,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Thermometer size={20} style={{ color: '#F59E0B' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: '#94A3B8' }}>Temperature</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9' }}>{vital.temp}°F</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: 'rgba(59,130,246,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Droplets size={20} style={{ color: '#3B82F6' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: '#94A3B8' }}>SpO2</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9' }}>{vital.spo2}%</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'medications' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>Medications</h2>
              <button style={{
                background: '#EF4444',
                border: 'none',
                color: 'white',
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <Plus size={16} />
                Add Medication
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {medications.map((med, index) => (
                <div
                  key={index}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 16,
                    padding: 20
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: 'rgba(239,68,68,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Pill size={20} style={{ color: '#EF4444' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{med.name}</h3>
                      <div style={{ fontSize: 14, color: '#94A3B8' }}>{med.dosage}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 12 }}>
                    <div style={{ marginBottom: 4 }}>Frequency: {med.frequency}</div>
                    <div style={{ marginBottom: 4 }}>Time: {med.time}</div>
                    <div style={{ marginBottom: 4 }}>Next dose: {med.nextDose}</div>
                    <div>Remaining: {med.remaining} pills</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button style={{
                      background: 'none',
                      border: '1px solid rgba(16,217,164,0.3)',
                      color: '#10D9A4',
                      padding: '6px 12px',
                      borderRadius: 6,
                      fontSize: 12,
                      cursor: 'pointer'
                    }}>
                      Mark as Taken
                    </button>
                    <button style={{
                      background: 'none',
                      border: '1px solid rgba(124,92,252,0.3)',
                      color: '#7C5CFC',
                      padding: '6px 12px',
                      borderRadius: 6,
                      fontSize: 12,
                      cursor: 'pointer'
                    }}>
                      Set Reminder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'consultation' && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 24 }}>Telehealth Consultation</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: 20
            }}>
              {[
                { title: 'Video Call', icon: Video, color: '#10D9A4', description: 'Start a video consultation with your doctor' },
                { title: 'Message', icon: MessageCircle, color: '#7C5CFC', description: 'Send a message to your healthcare provider' },
                { title: 'Emergency', icon: AlertTriangle, color: '#EF4444', description: 'Connect with emergency services immediately' },
                { title: 'Schedule', icon: Calendar, color: '#F59E0B', description: 'Book a new appointment' }
              ].map((option, index) => {
                const Icon = option.icon;
                return (
                  <button
                    key={index}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 16,
                      padding: 24,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      textAlign: 'left'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: `${option.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 16
                    }}>
                      <Icon size={24} style={{ color: option.color }} />
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 8px 0' }}>{option.title}</h3>
                    <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>{option.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PatientDashboardPage;
