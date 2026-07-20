import React, { useState, useEffect } from 'react';
import { Users, Stethoscope, UserCheck, Calendar, Clock, CheckCircle, XCircle, AlertCircle, TrendingUp, Activity, Phone, Mail, MapPin, BarChart3, PieChart, Filter, Search, Download } from 'lucide-react';
import { appointmentService, AppointmentStatistics, DoctorAppointmentSummary, PatientAppointmentSummary } from '@/services/appointmentService';
import { doctorService, Doctor } from '@/services/doctorService';
import { useAuth } from '@/hooks/useAuth';
import AppointmentList from '@/components/appointments/AppointmentList';

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dashboard data
  const [appointmentStats, setAppointmentStats] = useState<AppointmentStatistics | null>(null);
  const [doctorSummaries, setDoctorSummaries] = useState<DoctorAppointmentSummary[]>([]);
  const [patientSummaries, setPatientSummaries] = useState<PatientAppointmentSummary[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'doctors' | 'patients' | 'analytics'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load appointment statistics
      const statsResponse = await appointmentService.getAppointmentStatistics();
      setAppointmentStats(statsResponse);

      // Load all doctors
      const doctorsResponse = await doctorService.getDoctors();
      setDoctors(doctorsResponse.data);

      // Load doctor summaries
      const doctorSummariesPromises = doctorsResponse.data.map(async (doctor) => {
        try {
          const summary = await appointmentService.getDoctorAppointmentSummary(doctor.id);
          return summary;
        } catch (err) {
          return null;
        }
      });

      const doctorSummariesData = await Promise.all(doctorSummariesPromises);
      setDoctorSummaries(doctorSummariesData.filter(Boolean) as DoctorAppointmentSummary[]);

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId: string, newStatus: string) => {
    try {
      await appointmentService.updateAppointment(appointmentId, { status: newStatus as any });
      loadDashboardData();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update appointment');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-blue-600 bg-blue-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      case 'pending':
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  const exportData = async () => {
    try {
      const response = await appointmentService.getAppointments({ limit: 1000 });
      const data = response.data;

      // Create CSV
      const headers = ['ID', 'Doctor', 'Patient', 'Date', 'Time', 'Status', 'Notes'];
      const csvContent = [
        headers.join(','),
        ...data.map(apt => [
          apt.id,
          apt.doctor_name || '',
          apt.patient_name || '',
          apt.appointment_date,
          apt.appointment_time,
          apt.status,
          `"${apt.notes || ''}"`
        ].join(','))
      ].join('\n');

      // Download
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to export data');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Complete system overview and management</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={exportData}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Download className="w-4 h-4" />
              <span>Export Data</span>
            </button>
            <button
              onClick={loadDashboardData}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Activity className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      {appointmentStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Patients</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{patientSummaries.length}</p>
                <p className="text-xs text-gray-500 mt-1">Active patients</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Doctors</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{doctors.length}</p>
                <p className="text-xs text-gray-500 mt-1">Active doctors</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Stethoscope className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Appointments</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{appointmentStats.total_appointments}</p>
                <p className="text-xs text-gray-500 mt-1">All time</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today's Appointments</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{appointmentStats.today_appointments}</p>
                <p className="text-xs text-gray-500 mt-1">Scheduled today</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Status Breakdown */}
      {appointmentStats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointment Status</h3>
            <div className="space-y-3">
              {[
                { label: 'Pending', count: appointmentStats.pending_appointments, color: 'bg-yellow-500' },
                { label: 'Confirmed', count: appointmentStats.confirmed_appointments, color: 'bg-green-500' },
                { label: 'Completed', count: appointmentStats.completed_appointments, color: 'bg-blue-500' },
                { label: 'Cancelled', count: appointmentStats.cancelled_appointments, color: 'bg-red-500' }
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${color}`}></div>
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Upcoming Appointments</span>
                <span className="text-sm font-bold text-gray-900">{appointmentStats.upcoming_appointments}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Completion Rate</span>
                <span className="text-sm font-bold text-gray-900">
                  {appointmentStats.total_appointments > 0
                    ? Math.round((appointmentStats.completed_appointments / appointmentStats.total_appointments) * 100)
                    : 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Cancellation Rate</span>
                <span className="text-sm font-bold text-gray-900">
                  {appointmentStats.total_appointments > 0
                    ? Math.round((appointmentStats.cancelled_appointments / appointmentStats.total_appointments) * 100)
                    : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg border">
        <div className="border-b">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'overview', label: 'Overview', icon: BarChart3 },
              { key: 'appointments', label: 'Appointments', icon: Calendar },
              { key: 'doctors', label: 'Doctors', icon: Stethoscope },
              { key: 'patients', label: 'Patients', icon: Users },
              { key: 'analytics', label: 'Analytics', icon: PieChart }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${activeTab === key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top Performing Doctors */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Doctors</h3>
                <div className="space-y-3">
                  {doctorSummaries
                    .sort((a, b) => b.total_appointments - a.total_appointments)
                    .slice(0, 5)
                    .map((doctor) => (
                      <div key={doctor.doctor_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Stethoscope className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{doctor.doctor_name}</p>
                            <p className="text-sm text-gray-500">{doctor.specialization}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">{doctor.total_appointments}</p>
                          <p className="text-xs text-gray-500">total appointments</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">System Activity</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-blue-900">Today's Schedule</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-900">{appointmentStats?.today_appointments || 0}</p>
                    <p className="text-sm text-blue-700">appointments scheduled</p>
                  </div>

                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-900">Completed Today</span>
                    </div>
                    <p className="text-2xl font-bold text-green-900">{appointmentStats?.completed_appointments || 0}</p>
                    <p className="text-sm text-green-700">appointments completed</p>
                  </div>

                  <div className="bg-yellow-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="w-5 h-5 text-yellow-600" />
                      <span className="font-medium text-yellow-900">Pending</span>
                    </div>
                    <p className="text-2xl font-bold text-yellow-900">{appointmentStats?.pending_appointments || 0}</p>
                    <p className="text-sm text-yellow-700">awaiting confirmation</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search appointments..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <AppointmentList showFilters={true} limit={50} />
            </div>
          )}

          {activeTab === 'doctors' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">All Doctors</h3>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Add Doctor
                </button>
              </div>
              <div className="grid gap-4">
                {doctorSummaries.map((doctor) => (
                  <div key={doctor.doctor_id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Stethoscope className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{doctor.doctor_name}</p>
                          <p className="text-sm text-gray-500">{doctor.specialization}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-8 text-center">
                        <div>
                          <p className="font-bold text-gray-900">{doctor.total_appointments}</p>
                          <p className="text-xs text-gray-500">Total</p>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{doctor.today_appointments}</p>
                          <p className="text-xs text-gray-500">Today</p>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{doctor.available_slots_today}</p>
                          <p className="text-xs text-gray-500">Available</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">All Patients</h3>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Add Patient
                </button>
              </div>
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Patient management features coming soon</p>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Analytics & Reports</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-medium text-gray-900 mb-4">Appointment Trends</h4>
                  <div className="text-center py-8 text-gray-500">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Charts and analytics coming soon</p>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-medium text-gray-900 mb-4">Doctor Performance</h4>
                  <div className="text-center py-8 text-gray-500">
                    <PieChart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Performance metrics coming soon</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
