import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope, Users, Calendar, Activity, Heart, Brain,
  TrendingUp, Clock, AlertTriangle, CheckCircle, FileText,
  Settings, LogOut, Search, Bell, Plus, Filter, Download,
  Phone, Mail, MapPin, Award, Star, Eye, BarChart3
} from 'lucide-react';

const DoctorDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(3);

  // Mock data
  const stats = {
    totalPatients: 147,
    todayAppointments: 8,
    criticalAlerts: 2,
    pendingReports: 5,
    avgResponseTime: '12 min',
    satisfactionScore: 4.8
  };

  const recentPatients = [
    { id: 1, name: 'Sarah Johnson', age: 45, condition: 'Hypertension', lastVisit: '2 hours ago', status: 'stable', vitals: { bp: '120/80', hr: '72', temp: '98.6°F' }, photo: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face&auto=format' },
    { id: 2, name: 'Michael Chen', age: 62, condition: 'Diabetes Type 2', lastVisit: '5 hours ago', status: 'monitoring', vitals: { bp: '135/85', hr: '78', temp: '98.4°F' }, photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face&auto=format' },
    { id: 3, name: 'Emma Davis', age: 28, condition: 'Post-op Recovery', lastVisit: '1 day ago', status: 'improving', vitals: { bp: '118/75', hr: '68', temp: '98.8°F' }, photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face&auto=format' },
    { id: 4, name: 'Robert Wilson', age: 55, condition: 'Cardiac Arrhythmia', lastVisit: '3 days ago', status: 'critical', vitals: { bp: '145/90', hr: '95', temp: '99.2°F' }, photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face&auto=format' }
  ];

  const todayAppointments = [
    { id: 1, time: '9:00 AM', patient: 'Sarah Johnson', type: 'Follow-up', duration: '30 min', status: 'confirmed' },
    { id: 2, time: '10:30 AM', patient: 'Michael Chen', type: 'Consultation', duration: '45 min', status: 'confirmed' },
    { id: 3, time: '2:00 PM', patient: 'Emma Davis', type: 'Post-op Check', duration: '20 min', status: 'pending' },
    { id: 4, time: '3:30 PM', patient: 'Robert Wilson', type: 'Urgent Review', duration: '60 min', status: 'confirmed' }
  ];

  const alerts = [
    { id: 1, type: 'critical', patient: 'Robert Wilson', message: 'Elevated heart rate detected', time: '10 min ago', action: 'Review immediately' },
    { id: 2, type: 'warning', patient: 'Michael Chen', message: 'Blood pressure trending upward', time: '2 hours ago', action: 'Monitor closely' },
    { id: 3, type: 'info', patient: 'Sarah Johnson', message: 'Medication refill due', time: '1 day ago', action: 'Prescribe refill' }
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
              background: 'linear-gradient(135deg, #7C5CFC, #8B6BFF)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Stethoscope size={20} color="white" />
            </div>
            <div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(124, 92, 252, 0.1)',
                border: '1px solid rgba(124, 92, 252, 0.2)',
                padding: '2px 8px',
                borderRadius: 100,
                color: '#7C5CFC',
                fontSize: 9,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 4
              }}>
                <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#7C5CFC', boxShadow: '0 0 6px #7C5CFC' }} />
                Elite League
              </div>
              <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Doctor Dashboard</h1>
              <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>Dr. James Anderson</p>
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
            onClick={() => {
              localStorage.removeItem('rpm-auth-v2');
              navigate('/');
            }}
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
          { id: 'patients', label: 'Patients', icon: Users },
          { id: 'appointments', label: 'Appointments', icon: Calendar },
          { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
          { id: 'reports', label: 'Reports', icon: FileText }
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
                background: activeTab === tab.id ? 'rgba(124,92,252,0.1)' : 'transparent',
                border: 'none',
                color: activeTab === tab.id ? '#7C5CFC' : '#94A3B8',
                padding: '16px 0',
                borderBottom: activeTab === tab.id ? '2px solid #7C5CFC' : '2px solid transparent',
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 20
            }}>
              {[
                { label: 'Total Patients', value: stats.totalPatients, icon: Users, color: '#7C5CFC', change: '+12%' },
                { label: 'Today\'s Appointments', value: stats.todayAppointments, icon: Calendar, color: '#10D9A4', change: 'On track' },
                { label: 'Critical Alerts', value: stats.criticalAlerts, icon: AlertTriangle, color: '#EF4444', change: 'Action needed' },
                { label: 'Avg Response Time', value: stats.avgResponseTime, icon: Clock, color: '#F59E0B', change: '-15%' },
                { label: 'Satisfaction Score', value: stats.satisfactionScore, icon: Star, color: '#8B5CF6', change: '+0.3' },
                { label: 'Pending Reports', value: stats.pendingReports, icon: FileText, color: '#06B6D4', change: '2 due today' }
              ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={index}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 16,
                      padding: 24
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <TrendingUp size={12} style={{ color: '#10D9A4' }} />
                      <span style={{ fontSize: 11, color: '#10D9A4' }}>{stat.change}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Patients & Today's Appointments */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: 32
            }}>
              {/* Recent Patients */}
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Recent Patients</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {recentPatients.map(patient => (
                    <div
                      key={patient.id}
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 12,
                        padding: 16,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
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
                        borderRadius: '50%',
                        background: '#7C5CFC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: 16,
                        overflow: 'hidden'
                      }}>
                        {patient.photo ? (
                          <img
                            src={patient.photo}
                            alt={patient.name}
                            crossOrigin="anonymous"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : patient.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>{patient.name}</h3>
                          <span style={{ fontSize: 12, color: '#64748B' }}>{patient.age} years</span>
                        </div>
                        <p style={{ fontSize: 12, color: '#94A3B8', margin: '0 0 4px 0' }}>{patient.condition}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 11 }}>
                          <span style={{ color: '#64748B' }}>Last visit: {patient.lastVisit}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <div style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              background: getStatusColor(patient.status)
                            }} />
                            <span style={{ color: getStatusColor(patient.status) }}>{patient.status}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 10, color: '#64748B', marginBottom: 4 }}>Vitals</div>
                        <div style={{ fontSize: 11, color: '#94A3B8' }}>
                          <div>BP: {patient.vitals.bp}</div>
                          <div>HR: {patient.vitals.hr}</div>
                          <div>Temp: {patient.vitals.temp}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Today's Appointments */}
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Today's Schedule</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {todayAppointments.map(apt => (
                    <div
                      key={apt.id}
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 12,
                        padding: 16
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <Clock size={16} style={{ color: '#7C5CFC' }} />
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{apt.time}</span>
                      </div>
                      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px 0' }}>{apt.patient}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: '#94A3B8' }}>
                        <span>{apt.type}</span>
                        <span>•</span>
                        <span>{apt.duration}</span>
                        <span>•</span>
                        <div style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: apt.status === 'confirmed' ? '#10D9A4' : '#F59E0B'
                        }} />
                        <span style={{ color: apt.status === 'confirmed' ? '#10D9A4' : '#F59E0B' }}>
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

        {activeTab === 'patients' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>Patient Management</h2>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
                  <input
                    type="text"
                    placeholder="Search patients..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      padding: '8px 12px 8px 36px',
                      fontSize: 14,
                      color: '#F1F5F9',
                      outline: 'none',
                      width: 250
                    }}
                  />
                </div>
                <button style={{
                  background: '#7C5CFC',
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
                  Add Patient
                </button>
              </div>
            </div>
            {/* Patient list would go here */}
          </div>
        )}

        {activeTab === 'alerts' && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 24 }}>Patient Alerts</h2>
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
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
                      padding: '4px 12px',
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

export default DoctorDashboardPage;
