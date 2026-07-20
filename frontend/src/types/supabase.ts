/**
 * Supabase type definitions for RPM Platform
 * TypeScript types for all database models
 */

export enum AppointmentStatus {
  PENDING = "Pending",
  CONFIRMED = "Confirmed",
  CANCELLED = "Cancelled",
  COMPLETED = "Completed",
  NO_SHOW = "No Show"
}

export enum AlertSeverity {
  CRITICAL = "critical",
  WARNING = "warning",
  INFO = "info"
}

export enum AlertStatus {
  ACTIVE = "active",
  ACKNOWLEDGED = "acknowledged",
  RESOLVED = "resolved"
}

export enum Gender {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other"
}

export enum PatientStatus {
  STABLE = "stable",
  WARNING = "warning",
  CRITICAL = "critical",
  INACTIVE = "inactive"
}

// Base interface for Supabase models
export interface BaseSupabaseModel {
  id?: string
  created_at?: string
  updated_at?: string
}

// Patient Types
export interface PatientBase {
  full_name: string
  date_of_birth: string
  gender: Gender
  blood_type?: string
  status: PatientStatus
  doctor_id?: string
  room_number?: string
  diagnosis?: string
  admission_date: string
  avatar_url?: string
  contact_phone?: string
  emergency_contact?: string
}

export interface PatientCreate extends PatientBase { }

export interface PatientUpdate {
  full_name?: string
  date_of_birth?: string
  gender?: Gender
  blood_type?: string
  status?: PatientStatus
  doctor_id?: string
  room_number?: string
  diagnosis?: string
  admission_date?: string
  avatar_url?: string
  contact_phone?: string
  emergency_contact?: string
}

export interface Patient extends BaseSupabaseModel, PatientBase { }

// Doctor Types
export interface DoctorBase {
  full_name?: string
}

export interface DoctorCreate extends DoctorBase {
  id: string // Auth user ID
}

export interface DoctorUpdate {
  full_name?: string
}

export interface Doctor extends BaseSupabaseModel, DoctorBase {
  id: string // Auth user ID
}

// Appointment Types
export interface AppointmentBase {
  patient_id: string
  doctor_id: string
  appointment_date: string
  appointment_time: string
  status: AppointmentStatus
  notes?: string
}

export interface AppointmentCreate extends AppointmentBase { }

export interface AppointmentUpdate {
  patient_id?: string
  doctor_id?: string
  appointment_date?: string
  appointment_time?: string
  status?: AppointmentStatus
  notes?: string
}

export interface Appointment extends BaseSupabaseModel, AppointmentBase { }

// Vitals Types
export interface VitalsBase {
  patient_id: string
  heart_rate: number
  spo2: number
  systolic_bp: number
  diastolic_bp: number
  temperature: number
  respiratory_rate: number
  timestamp?: string
}

export interface VitalsCreate extends VitalsBase { }

export interface VitalsUpdate {
  heart_rate?: number
  spo2?: number
  systolic_bp?: number
  diastolic_bp?: number
  temperature?: number
  respiratory_rate?: number
  timestamp?: string
}

export interface Vitals extends BaseSupabaseModel, VitalsBase { }

// Alert Types
export interface AlertBase {
  patient_id: string
  severity: AlertSeverity
  status: AlertStatus
  title: string
  message: string
  vital_type?: string
  vital_value?: number
  threshold_breached?: number
  acknowledged_by?: string
  acknowledged_at?: string
  resolved_at?: string
}

export interface AlertCreate extends Omit<AlertBase, 'status' | 'acknowledged_by' | 'acknowledged_at' | 'resolved_at'> {
  status?: AlertStatus
}

export interface AlertUpdate {
  patient_id?: string
  severity?: AlertSeverity
  status?: AlertStatus
  title?: string
  message?: string
  vital_type?: string
  vital_value?: number
  threshold_breached?: number
  acknowledged_by?: string
  acknowledged_at?: string
  resolved_at?: string
}

export interface Alert extends BaseSupabaseModel, AlertBase { }

// Statistics Types
export interface PatientStats {
  total_patients: number
  stable_patients: number
  warning_patients: number
  critical_patients: number
  inactive_patients: number
}

export interface AppointmentStats {
  total_appointments: number
  pending_appointments: number
  confirmed_appointments: number
  completed_appointments: number
  cancelled_appointments: number
  today_appointments: number
}

export interface AlertStats {
  total_alerts: number
  active_alerts: number
  acknowledged_alerts: number
  resolved_alerts: number
  critical_alerts: number
  warning_alerts: number
}

export interface DashboardStats {
  patients: PatientStats
  appointments: AppointmentStats
  alerts: AlertStats
  doctor_wise_appointments: Array<Record<string, any>>
  patient_wise_appointments: Array<Record<string, any>>
}

// Database table types for Supabase
export interface Database {
  public: {
    Tables: {
      patients: {
        Row: Patient
        Insert: PatientCreate
        Update: PatientUpdate
      }
      doctors: {
        Row: Doctor
        Insert: DoctorCreate
        Update: DoctorUpdate
      }
      appointments: {
        Row: Appointment
        Insert: AppointmentCreate
        Update: AppointmentUpdate
      }
      vitals: {
        Row: Vitals
        Insert: VitalsCreate
        Update: VitalsUpdate
      }
      alerts: {
        Row: Alert
        Insert: AlertCreate
        Update: AlertUpdate
      }
    }
  }
}
