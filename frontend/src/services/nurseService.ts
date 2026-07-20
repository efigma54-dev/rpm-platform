import apiClient from '@/lib/apiClient';

export interface Nurse {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  department: string;
  license_number: string;
  years_of_experience: number;
  specialization?: string;
  shift: string;
  status: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NurseCreate {
  full_name: string;
  email: string;
  phone: string;
  department: string;
  license_number: string;
  years_of_experience: number;
  specialization?: string;
  shift: string;
  avatar_url?: string;
}

export interface NurseUpdate {
  full_name?: string;
  email?: string;
  phone?: string;
  department?: string;
  license_number?: string;
  years_of_experience?: number;
  specialization?: string;
  shift?: string;
  status?: string;
  avatar_url?: string;
}

export interface NurseAssignment {
  nurse_id: string;
  patient_id: string;
  department: string;
  shift: string;
  assigned_date: string;
  notes?: string;
}

export interface NurseAssignmentResponse extends NurseAssignment {
  id: string;
  nurse_name: string;
  patient_name: string;
  created_at: string;
}

export interface NurseStatistics {
  total_nurses: number;
  active_nurses: number;
  on_leave_nurses: number;
  department_breakdown: Record<string, number>;
  shift_breakdown: Record<string, number>;
}

export interface NurseListResponse {
  data: Nurse[];
  total: number;
  skip: number;
  limit: number;
}

class NurseService {
  private baseURL = '/nurses';

  async createNurse(nurse: NurseCreate): Promise<Nurse> {
    const response = await apiClient.post(this.baseURL, nurse);
    return response.data;
  }

  async getNurses(params?: {
    skip?: number;
    limit?: number;
    department?: string;
    status?: string;
    shift?: string;
  }): Promise<NurseListResponse> {
    const response = await apiClient.get(this.baseURL, { params });
    return response.data;
  }

  async getNurse(id: string): Promise<Nurse> {
    const response = await apiClient.get(`${this.baseURL}/${id}`);
    return response.data;
  }

  async updateNurse(id: string, nurse: NurseUpdate): Promise<Nurse> {
    const response = await apiClient.put(`${this.baseURL}/${id}`, nurse);
    return response.data;
  }

  async deleteNurse(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete(`${this.baseURL}/${id}`);
    return response.data;
  }

  async assignNurseToPatient(nurseId: string, assignment: NurseAssignment): Promise<NurseAssignmentResponse> {
    const response = await apiClient.post(`${this.baseURL}/${nurseId}/assign`, assignment);
    return response.data;
  }

  async getNurseAssignments(nurseId: string): Promise<NurseAssignmentResponse[]> {
    const response = await apiClient.get(`${this.baseURL}/${nurseId}/assignments`);
    return response.data;
  }

  async getNurseStatistics(): Promise<NurseStatistics> {
    const response = await apiClient.get(`${this.baseURL}/statistics/summary`);
    return response.data;
  }

  async getActiveNurses(): Promise<Nurse[]> {
    const response = await apiClient.get(`${this.baseURL}/active`);
    return response.data;
  }

  // Convenience methods
  async getNursesByDepartment(department: string): Promise<Nurse[]> {
    const response = await this.getNurses({ department });
    return response.data;
  }

  async getNursesByShift(shift: string): Promise<Nurse[]> {
    const response = await this.getNurses({ shift });
    return response.data;
  }

  async getNursesByStatus(status: string): Promise<Nurse[]> {
    const response = await this.getNurses({ status });
    return response.data;
  }
}

export const nurseService = new NurseService();
