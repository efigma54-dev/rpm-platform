import apiClient from '@/lib/apiClient';

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  email: string;
  phone: string;
  department?: string;
  license_number?: string;
  years_of_experience?: number;
  education?: string;
  bio?: string;
  avatar_url?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DoctorCreate {
  name: string;
  specialization: string;
  email: string;
  phone: string;
  department?: string;
  license_number?: string;
  years_of_experience?: number;
  education?: string;
  bio?: string;
  avatar_url?: string;
}

export interface DoctorUpdate {
  name?: string;
  specialization?: string;
  email?: string;
  phone?: string;
  department?: string;
  license_number?: string;
  years_of_experience?: number;
  education?: string;
  bio?: string;
  avatar_url?: string;
  is_active?: boolean;
}

export interface DoctorListResponse {
  data: Doctor[];
  total: number;
  skip: number;
  limit: number;
}

class DoctorService {
  private baseURL = '/doctors';

  async createDoctor(doctor: DoctorCreate): Promise<Doctor> {
    const response = await apiClient.post(this.baseURL, doctor);
    return response.data;
  }

  async getDoctors(params?: {
    skip?: number;
    limit?: number;
    specialization?: string;
    department?: string;
    is_active?: boolean;
  }): Promise<DoctorListResponse> {
    const response = await apiClient.get(this.baseURL, { params });
    return response.data;
  }

  async getDoctor(id: string): Promise<Doctor> {
    const response = await apiClient.get(`${this.baseURL}/${id}`);
    return response.data;
  }

  async updateDoctor(id: string, doctor: DoctorUpdate): Promise<Doctor> {
    const response = await apiClient.put(`${this.baseURL}/${id}`, doctor);
    return response.data;
  }

  async deleteDoctor(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete(`${this.baseURL}/${id}`);
    return response.data;
  }

  async getActiveDoctors(): Promise<Doctor[]> {
    const response = await this.getDoctors({ is_active: true });
    return response.data;
  }

  async getDoctorsBySpecialization(specialization: string): Promise<Doctor[]> {
    const response = await this.getDoctors({ specialization });
    return response.data;
  }

  async getDoctorsByDepartment(department: string): Promise<Doctor[]> {
    const response = await this.getDoctors({ department });
    return response.data;
  }

  async searchDoctors(query: string): Promise<Doctor[]> {
    const response = await apiClient.get(`${this.baseURL}/search`, { params: { q: query } });
    return response.data;
  }
}

export const doctorService = new DoctorService();
