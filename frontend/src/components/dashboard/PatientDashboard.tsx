import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, Mail, Plus, Filter, Search, CheckCircle, XCircle, AlertCircle, Activity, TrendingUp } from 'lucide-react';
import { appointmentService, Appointment, PatientAppointmentSummary } from '@/services/appointmentService';
import { doctorService, Doctor } from '@/services/doctorService';
import { useAuth } from '@/hooks/useAuth';
import AppointmentBooking from '@/components/appointments/AppointmentBooking';
import AppointmentList from '@/components/appointments/AppointmentList';

interface PatientDashboardProps {
  patientId?: string;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ patientId }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dashboard data
  const [patientSummary, setPatientSummary] = useState<PatientAppointmentSummary | null>(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [pastAppointments, setPastAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState<'overview' | 'book' | 'upcoming' | 'history' | 'profile'>('overview');
  const [showBookingModal, setShowBookingModal] = useState(false);

  const currentPatientId = patientId || user?.user_id;

  useEffect(() => {
    if (currentPatientId) {
      loadDashboardData();
    }
  }, [currentPatientId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load patient summary
      const summaryResponse = await appointmentService.getPatientAppointmentSummary(currentPatientId || '');
      setPatientSummary(summaryResponse);

      // Load upcoming appointments
      const upcomingResponse = await appointmentService.getUpcomingAppointments();
      const upcomingFiltered = upcomingResponse.filter(apt => apt.patient_id === currentPatientId);
      setUpcomingAppointments(upcomingFiltered);

      // Load past appointments
      const allResponse = await appointmentService.getAppointments({ patient_id: currentPatientId });
      const pastFiltered = allResponse.data.filter(apt =>
        new Date(`${apt.appointment_date}T${apt.appointment_time}`) < new Date()
      );
      setPastAppointments(pastFiltered);

      // Load doctors for booking
      const doctorsResponse = await doctorService.getActiveDoctors();
      setDoctors(doctorsResponse);

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSuccess = () => {
    setShowBookingModal(false);
    loadDashboardData();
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
            <h1 className="text-2xl font-bold text-gray-900">Patient Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Welcome back, {user?.display_name || 'Patient'}
            </p>
          </div>
          <button
            onClick={() => setShowBookingModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      {patientSummary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Appointments</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{patientSummary.total_appointments}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{patientSummary.upcoming_appointments}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{patientSummary.completed_appointments}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cancelled</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{patientSummary.cancelled_appointments}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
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
              { key: 'overview', label: 'Overview', icon: Activity },
              { key: 'upcoming', label: 'Upcoming', icon: Calendar },
              { key: 'history', label: 'History', icon: Clock },
              { key: 'profile', label: 'Profile', icon: User }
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
              {/* Next Appointment */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Next Appointment</h3>
                {upcomingAppointments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No upcoming appointments</p>
                    <button
                      onClick={() => setShowBookingModal(true)}
                      className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Book First Appointment
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingAppointments.slice(0, 3).map((appointment) => (
                      <div key={appointment.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="text-center">
                              <p className="text-lg font-bold text-gray-900">{formatTime(appointment.appointment_time)}</p>
                              <p className="text-xs text-gray-500">{formatDate(appointment.appointment_date)}</p>
                            </div>
                            <div className="w-px h-12 bg-gray-300"></div>
                            <div>
                              <p className="font-medium text-gray-900">{appointment.doctor_name}</p>
                              <p className="text-sm text-gray-500">{appointment.doctor_specialization}</p>
                              <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                                {appointment.status}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {appointment.status === 'pending' && (
                              <button
                                onClick={() => handleStatusUpdate(appointment.id, 'cancelled')}
                                className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                        {appointment.notes && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Notes:</span> {appointment.notes}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Activity */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {pastAppointments.slice(0, 3).map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${appointment.status === 'completed' ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {appointment.doctor_name} - {appointment.doctor_specialization}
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

          {activeTab === 'upcoming' && (
            <AppointmentList
              patientId={currentPatientId}
              showFilters={true}
              limit={20}
            />
          )}

          {activeTab === 'history' && (
            <AppointmentList
              patientId={currentPatientId}
              showFilters={true}
              limit={50}
            />
          )}

          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Profile Information</h3>
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Full Name</p>
                    <p className="text-gray-900">{user?.display_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Email</p>
                    <p className="text-gray-900">{user?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Phone</p>
                    <p className="text-gray-900">{user?.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Member Since</p>
                    <p className="text-gray-900">
                      {user?.email ? new Date(user.email).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Book Appointment</h2>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <AppointmentBooking
                onSuccess={handleBookingSuccess}
                onCancel={() => setShowBookingModal(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
