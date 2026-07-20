import { apiService, ApiResponse } from './apiService';

export interface DashboardPatientData {
  patient: {
    id: string;
    user_name: string;
    email: string;
    medical_record_number: string;
    blood_type: string;
    date_of_birth: string;
    emergency_contact_name: string;
    emergency_contact_phone: string;
  };
  upcoming_appointments: Array<{
    id: string;
    doctor_name: string;
    specialization: string;
    appointment_date: string;
    appointment_time: string;
    reason_for_visit: string;
    status: string;
  }>;
  appointment_history: Array<{
    id: string;
    doctor_name: string;
    appointment_date: string;
    status: string;
    notes: string;
  }>;
  vitals: Array<{
    recorded_at: string;
    temperature: number;
    blood_pressure_systolic: number;
    blood_pressure_diastolic: number;
    heart_rate: number;
  }>;
  alerts: Array<{
    id: string;
    title: string;
    message: string;
    priority: string;
    created_at: string;
  }>;
  statistics: {
    total_appointments: number;
    upcoming_appointments: number;
    completed_appointments: number;
    cancelled_appointments: number;
  };
}

export interface DashboardDoctorData {
  doctor: {
    id: string;
    user_name: string;
    specialization: string;
    department: string;
    consultation_fee: number;
  };
  today_appointments: Array<{
    id: string;
    patient_name: string;
    appointment_time: string;
    reason_for_visit: string;
    status: string;
  }>;
  upcoming_appointments: Array<{
    id: string;
    patient_name: string;
    appointment_date: string;
    appointment_time: string;
    reason_for_visit: string;
  }>;
  statistics: {
    total_appointments: number;
    today_appointments: number;
    completed_appointments: number;
    pending_appointments: number;
    revenue: number;
  };
  availability: {
    available_days: string[];
    available_time_start: string;
    available_time_end: string;
    max_patients_per_day: number;
  };
}

export interface DashboardNurseData {
  nurse: {
    id: string;
    user_name: string;
    department: string;
    specialization: string;
    shift_type: string;
  };
  assigned_patients: Array<{
    id: string;
    patient_name: string;
    room_number: string;
    last_vitals: {
      recorded_at: string;
      temperature: number;
      blood_pressure: string;
    };
  }>;
  vitals_to_record: Array<{
    patient_id: string;
    patient_name: string;
    last_vitals: string;
  }>;
  alerts: Array<{
    id: string;
    patient_name: string;
    message: string;
    priority: string;
    created_at: string;
  }>;
  statistics: {
    total_patients: number;
    vitals_recorded_today: number;
    alerts_pending: number;
    tasks_completed: number;
  };
}

export interface DashboardAdminData {
  statistics: {
    total_users: number;
    total_patients: number;
    total_doctors: number;
    total_nurses: number;
    total_appointments: number;
    today_appointments: number;
    pending_appointments: number;
    completed_appointments: number;
    revenue_today: number;
  };
  recent_activity: Array<{
    type: string;
    description: string;
    timestamp: string;
    user_name: string;
  }>;
  analytics: {
    appointments_trend: Array<{
      date: string;
      appointments: number;
    }>;
    department_distribution: Array<{
      department: string;
      count: number;
    }>;
    user_growth: Array<{
      month: string;
      users: number;
    }>;
  };
  alerts: Array<{
    id: string;
    type: string;
    message: string;
    priority: string;
    created_at: string;
  }>;
}

export interface RealtimeUpdate {
  updates: Array<{
    type: 'appointment' | 'vital' | 'alert' | 'user';
    action: 'created' | 'updated' | 'deleted';
    data: any;
    timestamp: string;
  }>;
  timestamp: string;
  total_updates: number;
}

class DashboardService {
  private baseURL = '/dashboard';

  async getPatientDashboard(): Promise<DashboardPatientData> {
    const response = await apiService.get<DashboardPatientData>(`${this.baseURL}/patient`);
    return response.data!;
  }

  async getDoctorDashboard(): Promise<DashboardDoctorData> {
    const response = await apiService.get<DashboardDoctorData>(`${this.baseURL}/doctor`);
    return response.data!;
  }

  async getNurseDashboard(): Promise<DashboardNurseData> {
    const response = await apiService.get<DashboardNurseData>(`${this.baseURL}/nurse`);
    return response.data!;
  }

  async getAdminDashboard(): Promise<DashboardAdminData> {
    const response = await apiService.get<DashboardAdminData>(`${this.baseURL}/admin`);
    return response.data!;
  }

  async getRealtimeUpdates(lastUpdate?: string): Promise<RealtimeUpdate> {
    const params = lastUpdate ? { last_update: lastUpdate } : {};
    const response = await apiService.get<RealtimeUpdate>(`${this.baseURL}/realtime/updates`, params);
    return response.data!;
  }

  // Quick stats methods
  async getQuickStats(): Promise<{
    today_appointments: number;
    pending_appointments: number;
    unread_alerts: number;
    active_users: number;
  }> {
    const response = await apiService.get<any>('/analytics/system/health');
    const data = response.data || {};
    return {
      today_appointments: data.appointment_metrics?.appointments_today || 0,
      pending_appointments: data.appointment_metrics?.pending_appointments || 0,
      unread_alerts: data.alert_metrics?.total_unread || 0,
      active_users: data.user_metrics?.active_users_last_7_days || 0
    };
  }

  // Methods for different user roles
  async getMyDashboard(role: string): Promise<any> {
    switch (role) {
      case 'patient':
        return this.getPatientDashboard();
      case 'doctor':
        return this.getDoctorDashboard();
      case 'nurse':
        return this.getNurseDashboard();
      case 'admin':
        return this.getAdminDashboard();
      default:
        throw new Error(`Unknown role: ${role}`);
    }
  }
}

export const dashboardService = new DashboardService();
