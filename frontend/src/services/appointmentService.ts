import { apiService, ApiResponse } from './apiService';

export interface Appointment {
  id: string;
  doctor_id: string;
  patient_id: string;
  appointment_date: string;
  appointment_time: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
  doctor_name?: string;
  doctor_specialization?: string;
  patient_name?: string;
  patient_phone?: string;
}

export interface AppointmentCreate {
  doctor_id: string;
  patient_id?: string;
  appointment_date: string;
  appointment_time: string;
  notes?: string;
}

export interface AppointmentUpdate {
  doctor_id?: string;
  patient_id?: string;
  appointment_date?: string;
  appointment_time?: string;
  notes?: string;
  status?: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export interface AvailableSlot {
  date: string;
  time: string;
  available: boolean;
  doctor_id: string;
  doctor_name: string | undefined;
}

export interface AvailableSlotsResponse {
  doctor_id: string;
  doctor_name?: string;
  available_slots: AvailableSlot[];
  booked_slots: AvailableSlot[];
}

export interface AppointmentStatistics {
  total_appointments: number;
  today_appointments: number;
  upcoming_appointments: number;
  completed_appointments: number;
  cancelled_appointments: number;
  pending_appointments: number;
  confirmed_appointments: number;
}

export interface DoctorAppointmentSummary {
  doctor_id: string;
  doctor_name: string;
  specialization?: string;
  total_appointments: number;
  today_appointments: number;
  upcoming_appointments: number;
  available_slots_today: number;
}

export interface PatientAppointmentSummary {
  patient_id: string;
  patient_name: string;
  total_appointments: number;
  upcoming_appointments: number;
  completed_appointments: number;
  cancelled_appointments: number;
}

export interface AppointmentListResponse {
  data: Appointment[];
  total: number;
  skip: number;
  limit: number;
}

class AppointmentService {
  private baseURL = '/appointments';

  async createAppointment(appointment: AppointmentCreate): Promise<Appointment> {
    const response = await apiService.post<Appointment>(this.baseURL, appointment);
    return response.data!;
  }

  async getAppointments(params?: {
    skip?: number;
    limit?: number;
    doctor_id?: string;
    patient_id?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<AppointmentListResponse> {
    const response = await apiService.get<AppointmentListResponse>(this.baseURL, params);
    return response.data!;
  }

  async getAppointment(id: string): Promise<Appointment> {
    const response = await apiService.get<Appointment>(`${this.baseURL}/${id}`);
    return response.data!;
  }

  async updateAppointment(id: string, appointment: AppointmentUpdate): Promise<Appointment> {
    const response = await apiService.put<Appointment>(`${this.baseURL}/${id}`, appointment);
    return response.data!;
  }

  async deleteAppointment(id: string): Promise<{ message: string }> {
    const response = await apiService.delete<{ message: string }>(`${this.baseURL}/${id}`);
    return response.data!;
  }

  async getAvailableSlots(doctorId: string, date: string): Promise<AvailableSlotsResponse> {
    const response = await apiService.get<AvailableSlotsResponse>(`${this.baseURL}/doctor/${doctorId}/available-slots`, {
      appointment_date: date
    });
    return response.data!;
  }

  async getAppointmentStatistics(): Promise<AppointmentStatistics> {
    const response = await apiService.get<AppointmentStatistics>(`${this.baseURL}/statistics/summary`);
    return response.data!;
  }

  async getDoctorAppointmentSummary(doctorId: string): Promise<DoctorAppointmentSummary> {
    const response = await apiService.get<DoctorAppointmentSummary>(`${this.baseURL}/doctor/${doctorId}/summary`);
    return response.data!;
  }

  async getPatientAppointmentSummary(patientId: string): Promise<PatientAppointmentSummary> {
    const response = await apiService.get<PatientAppointmentSummary>(`${this.baseURL}/patient/${patientId}/summary`);
    return response.data!;
  }

  async getUpcomingAppointments(): Promise<Appointment[]> {
    const today = new Date().toISOString().split('T')[0];
    const response = await apiService.get<AppointmentListResponse>(this.baseURL, {
      date_from: today,
      status: 'confirmed,completed'
    });
    return response.data!.data.filter(apt => new Date(apt.appointment_date) >= new Date());
  }

  // Convenience methods for common operations
  async getMyAppointments(patientId: string): Promise<Appointment[]> {
    const response = await this.getAppointments({ patient_id: patientId });
    return response.data;
  }

  async getDoctorAppointments(doctorId: string): Promise<Appointment[]> {
    const response = await this.getAppointments({ doctor_id: doctorId });
    return response.data;
  }

  async getTodayAppointments(): Promise<Appointment[]> {
    const today = new Date().toISOString().split('T')[0];
    const response = await this.getAppointments({ date_from: today, date_to: today });
    return response.data;
  }

  async confirmAppointment(id: string): Promise<Appointment> {
    return this.updateAppointment(id, { status: 'confirmed' });
  }

  async completeAppointment(id: string): Promise<Appointment> {
    return this.updateAppointment(id, { status: 'completed' });
  }

  async cancelAppointment(id: string): Promise<Appointment> {
    return this.updateAppointment(id, { status: 'cancelled' });
  }
}

export const appointmentService = new AppointmentService();
