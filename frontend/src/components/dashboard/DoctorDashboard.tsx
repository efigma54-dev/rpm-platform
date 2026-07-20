import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, User, CheckCircle, XCircle, AlertCircle, TrendingUp, Activity, Phone, Mail, MapPin } from 'lucide-react';
import { dashboardService, DashboardDoctorData } from '@/services/dashboardService';
import { appointmentService, Appointment } from '@/services/appointmentService';
import { useAuth } from '@/hooks/useAuth';
import AppointmentList from '@/components/appointments/AppointmentList';

interface DoctorDashboardProps {
  doctorId?: string;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ doctorId }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dashboard data
  const [dashboardData, setDashboardData] = useState<DashboardDoctorData | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState<'overview' | 'today' | 'upcoming' | 'all'>('overview');

  const currentDoctorId = doctorId || user?.user_id;

  useEffect(() => {
    if (currentDoctorId) {
      loadDashboardData();
    }
  }, [currentDoctorId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load dashboard data
      const dashboardResponse = await dashboardService.getDoctorDashboard();
      setDashboardData(dashboardResponse);

      // Load today's appointments
      const todayResponse = await appointmentService.getAppointments({
        doctor_id: currentDoctorId,
        date_from: new Date().toISOString().split('T')[0],
        date_to: new Date().toISOString().split('T')[0]
      });
      setTodayAppointments(todayResponse.data || []);

      // Load upcoming appointments
      const upcomingResponse = await appointmentService.getUpcomingAppointments();
      const upcomingFiltered = upcomingResponse.filter(apt => apt.doctor_id === currentDoctorId);
      setUpcomingAppointments(upcomingFiltered);

      // Load doctor info from dashboard data
      // Note: Doctor info is now part of dashboardData.doctor

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId: string, newStatus: string) => {
    try {
      await appointmentService.updateAppointment(appointmentId, { status: newStatus as any });
      loadDashboardData(); // Refresh data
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

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-900/20 border border-red-700 rounded-lg">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-100">
              Doctor Dashboard
            </h1>
            <p className="text-gray-400 mt-1">
              {dashboardData?.doctor?.user_name || user?.display_name || 'Doctor'} - {dashboardData?.doctor?.specialization || 'General Practice'}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-green-900/30 text-green-400 rounded-full text-sm font-medium">
              Active
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {dashboardData?.statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Appointments</p>
                <p className="text-2xl font-bold text-gray-100 mt-2">{dashboardData?.statistics?.total_appointments || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Today's Appointments</p>
                <p className="text-2xl font-bold text-gray-100 mt-2">{dashboardData?.statistics?.today_appointments || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-900/30 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Upcoming</p>
                <p className="text-2xl font-bold text-gray-100 mt-2">{dashboardData?.statistics?.pending_appointments || 0}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Available Slots Today</p>
                <p className="text-2xl font-bold text-gray-100 mt-2">{dashboardData?.statistics?.completed_appointments || 0}</p>
              </div>
              <div className="w-12 h-12 bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="border-b border-gray-700">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'overview', label: 'Overview', icon: Activity },
              { key: 'today', label: "Today's Appointments", icon: Calendar },
              { key: 'upcoming', label: 'Upcoming', icon: Clock },
              { key: 'all', label: 'All Appointments', icon: Users }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${activeTab === key
                  ? 'border-purple-500 text-purple-400'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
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
              {/* Today's Schedule */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Schedule</h3>
                {todayAppointments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No appointments scheduled for today</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {todayAppointments.map((appointment) => (
                      <div key={appointment.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="text-center">
                              <p className="text-lg font-bold text-gray-900">{formatTime(appointment.appointment_time)}</p>
                              <p className="text-xs text-gray-500">{formatDate(appointment.appointment_date)}</p>
                            </div>
                            <div className="w-px h-12 bg-gray-300"></div>
                            <div>
                              <p className="font-medium text-gray-900">{appointment.patient_name}</p>
                              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                                {appointment.patient_phone && (
                                  <span className="flex items-center space-x-1">
                                    <Phone className="w-3 h-3" />
                                    <span>{appointment.patient_phone}</span>
                                  </span>
                                )}
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                                  {appointment.status}
                                </span>
                              </div>
                              {appointment.notes && (
                                <p className="text-sm text-gray-600 mt-2">{appointment.notes}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {appointment.status === 'pending' && (
                              <button
                                onClick={() => handleStatusUpdate(appointment.id, 'confirmed')}
                                className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                              >
                                Confirm
                              </button>
                            )}
                            {appointment.status === 'confirmed' && (
                              <button
                                onClick={() => handleStatusUpdate(appointment.id, 'completed')}
                                className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                              >
                                Complete
                              </button>
                            )}
                            {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                              <button
                                onClick={() => handleStatusUpdate(appointment.id, 'cancelled')}
                                className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Activity */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {upcomingAppointments.slice(0, 3).map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Appointment with {appointment.patient_name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'today' && (
            <AppointmentList doctorId={currentDoctorId} showFilters={false} limit={20} />
          )}

          {activeTab === 'upcoming' && (
            <AppointmentList
              doctorId={currentDoctorId}
              showFilters={true}
              limit={20}
            />
          )}

          {activeTab === 'all' && (
            <AppointmentList
              doctorId={currentDoctorId}
              showFilters={true}
              limit={50}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
