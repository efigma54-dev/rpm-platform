// ── User & Auth ────────────────────────────────────────────────────
export type UserRole = 'doctor' | 'nurse' | 'patient' | 'admin'

export interface User {
  id: string
  user_id: string
  email: string
  full_name: string
  display_name: string
  role: UserRole
  avatar_url?: string | null
  phone?: string | null
  phone_number?: string | null
  email_verified?: boolean
  token?: string
  created_at: string
  updateProfile?: (data: { displayName?: string }) => Promise<void>
}

// Firebase User interfaces for Web SDK
export interface FirebaseUser {
  uid: string
  email?: string | null
  displayName?: string | null
  phoneNumber?: string | null
  photoURL?: string | null
  emailVerified?: boolean
  updateProfile?: (data: { displayName?: string }) => Promise<void>
}

// ── Patient ────────────────────────────────────────────────────────
export type PatientStatus = 'stable' | 'warning' | 'critical' | 'inactive'

export interface Patient {
  id?: string
  full_name: string
  date_of_birth: string
  gender: 'male' | 'female' | 'other'
  blood_type?: string
  status: PatientStatus
  doctor_id?: string
  room_number?: string
  diagnosis?: string
  admission_date: string
  avatar_url?: string
  photo?: string
  contact_phone?: string
  emergency_contact?: string
  created_at?: string
  updated_at?: string
}

// ── Vitals ────────────────────────────────────────────────────────
export interface VitalReading {
  id?: string
  patient_id: string
  timestamp: string
  heart_rate: number          // bpm
  spo2: number                // %
  systolic_bp: number         // mmHg
  diastolic_bp: number        // mmHg
  temperature: number         // °C
  respiratory_rate: number    // breaths/min
  created_at?: string
}

export interface VitalThreshold {
  vital: keyof Omit<VitalReading, 'id' | 'patient_id' | 'timestamp' | 'created_at'>
  min: number
  max: number
  unit: string
}

// ── Alerts ────────────────────────────────────────────────────────
export type AlertSeverity = 'critical' | 'warning' | 'info'
export type AlertStatus = 'active' | 'acknowledged' | 'resolved'

export interface Alert {
  id?: string
  patient_id: string
  patient_name?: string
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
  created_at?: string
}

// ── Dashboard Stats ───────────────────────────────────────────────
export interface DashboardStats {
  total_patients: number
  critical_patients: number
  warning_patients: number
  stable_patients: number
  active_alerts: number
  system_uptime: number       // %
  monitoring_coverage: number // %
  early_detection_rate: number // %
}

// ── API Response wrapper ──────────────────────────────────────────
export interface ApiResponse<T> {
  data: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  has_more: boolean
}

// ── Auth forms ────────────────────────────────────────────────────
export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthError {
  field?: 'email' | 'password' | 'general'
  message: string
}

// ── Portal vitals summary ─────────────────────────────────────────
export interface PatientPortalData {
  patient: Patient
  latestVitals: VitalReading | null
  recentAlerts: Alert[]
  trend: 'improving' | 'stable' | 'declining'
}

export * from './appointment'
export * from './medicalReport'
