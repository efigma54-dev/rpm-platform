import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, Users, Calendar, Clock, AlertTriangle, CheckCircle, 
  FileText, Settings, LogOut, Search, Bell, Plus, Filter, Download,
  Heart, Droplets, Thermometer, TrendingUp, Shield, Stethoscope,
  Pill, Syringe, Monitor, BedDouble, Phone, Mail
} from 'lucide-react';

const NurseDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(5);

  // Mock data
  const stats = {
    assignedPatients: 24,
    vitalsMonitored: 18,
    medicationsAdministered: 47,
    alertsResponded: 12,
    shiftProgress: '65%',
    avgResponseTime: '8 min'
  };

  const patientVitals = [
    { id: 1, name: 'Sarah Johnson', room: '201A', bed: '1', vitals: { bp: '120/80', hr: '72', temp: '98.6°F', spo2: '98%' }, status: 'stable', lastUpdate: '2 min ago' },
    { id: 2, name: 'Michael Chen', room: '201B', bed: '2', vitals: { bp: '135/85', hr: '78', temp: '98.4°F', spo2: '96%' }, status: 'monitoring', lastUpdate: '5 min ago' },
    { id: 3, name: 'Emma Davis', room: '202A', bed: '1', vitals: { bp: '118/75', hr: '68', temp: '98.8°F', spo2: '99%' }, status: 'improving', lastUpdate: '1 min ago' },
    { id: 4, name: 'Robert Wilson', room: '202B', bed: '2', vitals: { bp: '145/90', hr: '95', temp: '99.2°F', spo2: '94%' }, status: 'critical', lastUpdate: '3 min ago' },
    { id: 5, name: 'Lisa Martinez', room: '203A', bed: '1', vitals: { bp: '125/82', hr: '75', temp: '98.2°F', spo2: '97%' }, status: 'stable', lastUpdate: '4 min ago' },
    { id: 6, name: 'James Brown', room: '203B', bed: '2', vitals: { bp: '130/88', hr: '82', temp: '98.7°F', spo2: '95%' }, status: 'monitoring', lastUpdate: '6 min ago' }
  ];

  const medicationSchedule = [
    { id: 1, time: '8:00 AM', patient: 'Sarah Johnson', medication: 'Lisinopril 10mg', dosage: '1 tablet', status: 'administered', administeredBy: 'Nurse Smith' },
    { id: 2, time: '9:00 AM', patient: 'Michael Chen', medication: 'Metformin 500mg', dosage: '2 tablets', status: 'pending', administeredBy: null },
    { id: 3, time: '10:00 AM', patient: 'Emma Davis', medication: 'Oxycodone 5mg', dosage: '1 tablet', status: 'pending', administeredBy: null },
    { id: 4, time: '11:00 AM', patient: 'Robert Wilson', medication: 'Furosemide 40mg', dosage: '1 tablet', status: 'pending', administeredBy: null },
    { id: 5, time: '12:00 PM', patient: 'Lisa Martinez', medication: 'Atorvastatin 20mg', dosage: '1 tablet', status: 'pending', administeredBy: null }
  ];

  const alerts = [
    { id: 1, type: 'critical', patient: 'Robert Wilson', message: 'SpO2 dropped below 95%', time: '3 min ago', action: 'Check oxygen levels' },
    { id: 2, type: 'warning', patient: 'Michael Chen', message: 'Blood pressure elevated', time: '15 min ago', action: 'Monitor vitals' },
    { id: 3, type: 'info', patient: 'Sarah Johnson', message: 'Medication due in 30 min', time: '25 min ago', action: 'Prepare medication' },
    { id: 4, type: 'critical', patient: 'Emma Davis', message: 'Heart rate irregular', time: '45 min ago', action: 'Notify physician' },
    { id: 5, type: 'warning', patient: 'Lisa Martinez', message: 'Temperature slightly elevated', time: '1 hour ago', action: 'Monitor temperature' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return '#10D9A4';
      case 'monitoring': return '#F59E0B';
      case 'improving': return '#7C5CFC';
      case 'critical': return '#EF4444';
      default: return '#64748B';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return '#EF4444';
      case 'warning': return '#F59E0B';
      case 'info': return '#3B82F6';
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
              background: 'linear-gradient(135deg, #10D9A4, #34D399)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Activity size={20} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Nurse Dashboard</h1>
              <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>Sarah Williams, RN</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={16} style={{ color: '#10D9A4' }} />
            <span style={{ fontSize: 14, color: '#94A3B8' }}>Shift: 7AM - 7PM</span>
          </div>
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
          { id: 'overview', label: 'Overview', icon: Monitor },
          { id: 'patients', label: 'Patient Vitals', icon: Heart },
          { id: 'medications', label: 'Medications', icon: Pill },
          { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
          { id: 'schedule', label: 'Schedule', icon: Calendar }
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
                background: activeTab === tab.id ? 'rgba(16,217,164,0.1)' : 'transparent',
                border: 'none',
                color: activeTab === tab.id ? '#10D9A4' : '#94A3B8',
                padding: '16px 0',
                borderBottom: activeTab === tab.id ? '2px solid #10D9A4' : '2px solid transparent',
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
            {/* Stats Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 20
            }}>
              {[
                { label: 'Assigned Patients', value: stats.assignedPatients, icon: Users, color: '#10D9A4', change: 'Active now' },
                { label: 'Vitals Monitored', value: stats.vitalsMonitored, icon: Heart, color: '#7C5CFC', change: 'Real-time' },
                { label: 'Meds Administered', value: stats.medicationsAdministered, icon: Pill, color: '#F59E0B', change: 'Today' },
                { label: 'Alerts Responded', value: stats.alertsResponded, icon: CheckCircle, color: '#EF4444', change: 'Last hour' },
                { label: 'Shift Progress', value: stats.shiftProgress, icon: Clock, color: '#8B5CF6', change: 'On track' },
                { label: 'Avg Response', value: stats.avgResponseTime, icon: TrendingUp, color: '#06B6D4', change: 'Excellent' }
              ].map((stat, index) => {
                const Icon = stat.icon;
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
                        background: `${stat.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Icon size={20} style={{ color: stat.color }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>{stat.label}</p>
                        <p style={{ fontSize: 24, fontWeight: 700, color: '#F1F5F9', margin: 0 }}>{stat.value}</p>
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#10D9A4' }}>{stat.change}</div>
                  </div>
                );
              })}
            </div>

            {/* Patient Vitals & Medications */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: 32
            }}>
              {/* Patient Vitals */}
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Patient Vitals Monitoring</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                  {patientVitals.map(patient => (
                    <div
                      key={patient.id}
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: `1px solid ${getStatusColor(patient.status)}30`,
                        borderRadius: 12,
                        padding: 16,
                        borderLeft: `4px solid ${getStatusColor(patient.status)}`
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div>
                          <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>{patient.name}</h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#64748B', marginTop: 4 }}>
                            <BedDouble size={12} />
                            <span>Room {patient.room}, Bed {patient.bed}</span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: getStatusColor(patient.status),
                            margin: '0 auto 4px'
                          }} />
                          <span style={{ fontSize: 10, color: getStatusColor(patient.status) }}>{patient.status}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Heart size={12} style={{ color: '#EF4444' }} />
                          <span style={{ color: '#94A3B8' }}>BP:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{patient.vitals.bp}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Activity size={12} style={{ color: '#EF4444' }} />
                          <span style={{ color: '#94A3B8' }}>HR:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{patient.vitals.hr}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Thermometer size={12} style={{ color: '#F59E0B' }} />
                          <span style={{ color: '#94A3B8' }}>Temp:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{patient.vitals.temp}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Droplets size={12} style={{ color: '#3B82F6' }} />
                          <span style={{ color: '#94A3B8' }}>SpO2:</span>
                          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{patient.vitals.spo2}</span>
                        </div>
                      </div>
                      
                      <div style={{ fontSize: 10, color: '#64748B', marginTop: 8 }}>
                        Last update: {patient.lastUpdate}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Medication Schedule */}
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Medication Schedule</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {medicationSchedule.map(med => (
                    <div
                      key={med.id}
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 12,
                        padding: 16
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <Clock size={14} style={{ color: '#10D9A4' }} />
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{med.time}</span>
                      </div>
                      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px 0' }}>{med.patient}</h3>
                      <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 8 }}>
                        {med.medication} - {med.dosage}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: med.status === 'administered' ? '#10D9A4' : '#F59E0B'
                        }} />
                        <span style={{ 
                          fontSize: 11, 
                          color: med.status === 'administered' ? '#10D9A4' : '#F59E0B',
                          fontWeight: 600
                        }}>
                          {med.status === 'administered' ? 'Administered' : 'Pending'}
                        </span>
                        {med.status === 'administered' && med.administeredBy && (
                          <span style={{ fontSize: 10, color: '#64748B' }}>
                            by {med.administeredBy}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'patients' && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 24 }}>Patient Vitals Monitoring</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {patientVitals.map(patient => (
                <div
                  key={patient.id}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${getStatusColor(patient.status)}30`,
                    borderRadius: 16,
                    padding: 20,
                    borderLeft: `4px solid ${getStatusColor(patient.status)}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{patient.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#64748B', marginTop: 4 }}>
                        <BedDouble size={12} />
                        <span>Room {patient.room}, Bed {patient.bed}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        background: getStatusColor(patient.status),
                        margin: '0 auto 4px'
                      }} />
                      <span style={{ fontSize: 11, color: getStatusColor(patient.status) }}>{patient.status}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Heart size={16} style={{ color: '#EF4444' }} />
                      <div>
                        <span style={{ fontSize: 10, color: '#64748B' }}>Blood Pressure</span>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{patient.vitals.bp}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Activity size={16} style={{ color: '#EF4444' }} />
                      <div>
                        <span style={{ fontSize: 10, color: '#64748B' }}>Heart Rate</span>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{patient.vitals.hr}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Thermometer size={16} style={{ color: '#F59E0B' }} />
                      <div>
                        <span style={{ fontSize: 10, color: '#64748B' }}>Temperature</span>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{patient.vitals.temp}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Droplets size={16} style={{ color: '#3B82F6' }} />
                      <div>
                        <span style={{ fontSize: 10, color: '#64748B' }}>SpO2</span>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{patient.vitals.spo2}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: '#64748B' }}>
                    <span>Last update: {patient.lastUpdate}</span>
                    <button style={{
                      background: 'none',
                      border: '1px solid rgba(16,217,164,0.3)',
                      color: '#10D9A4',
                      padding: '4px 12px',
                      borderRadius: 6,
                      cursor: 'pointer'
                    }}>
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'medications' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>Medication Administration</h2>
              <button style={{
                background: '#10D9A4',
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
                Log Medication
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {medicationSchedule.map(med => (
                <div
                  key={med.id}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 12,
                    padding: 20
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                        <Clock size={16} style={{ color: '#10D9A4' }} />
                        <span style={{ fontSize: 16, fontWeight: 600 }}>{med.time}</span>
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: med.status === 'administered' ? '#10D9A4' : '#F59E0B'
                        }} />
                        <span style={{ 
                          fontSize: 12, 
                          color: med.status === 'administered' ? '#10D9A4' : '#F59E0B',
                          fontWeight: 600
                        }}>
                          {med.status === 'administered' ? 'Administered' : 'Pending'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 8px 0' }}>{med.patient}</h3>
                      <div style={{ fontSize: 14, color: '#94A3B8', marginBottom: 12 }}>
                        <div style={{ fontWeight: 600, color: '#F1F5F9', marginBottom: 4 }}>{med.medication}</div>
                        <div>Dosage: {med.dosage}</div>
                      </div>
                      {med.status === 'administered' && med.administeredBy && (
                        <div style={{ fontSize: 12, color: '#64748B' }}>
                          Administered by: {med.administeredBy}
                        </div>
                      )}
                    </div>
                    {med.status === 'pending' && (
                      <button style={{
                        background: '#10D9A4',
                        border: 'none',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}>
                        Mark as Given
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'alerts' && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 24 }}>Patient Alerts & Notifications</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {alerts.map(alert => (
                <div
                  key={alert.id}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${getAlertColor(alert.type)}30`,
                    borderRadius: 12,
                    padding: 20,
                    borderLeft: `4px solid ${getAlertColor(alert.type)}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <AlertTriangle size={20} style={{ color: getAlertColor(alert.type) }} />
                      <div>
                        <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{alert.patient}</h3>
                        <p style={{ fontSize: 14, color: '#94A3B8', margin: '4px 0' }}>{alert.message}</p>
                      </div>
                    </div>
                    <span style={{ fontSize: 12, color: '#64748B' }}>{alert.time}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: getAlertColor(alert.type), fontWeight: 600 }}>
                      {alert.action}
                    </span>
                    <button style={{
                      background: 'none',
                      border: `1px solid ${getAlertColor(alert.type)}`,
                      color: getAlertColor(alert.type),
                      padding: '6px 16px',
                      borderRadius: 6,
                      fontSize: 12,
                      cursor: 'pointer'
                    }}>
                      Take Action
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default NurseDashboardPage;
