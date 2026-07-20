/**
 * useMockData — Hybrid hook that uses Supabase when available, falls back to mock data
 * Automatically switches to real database when Supabase is configured
 */
import { useState, useEffect } from 'react'
import type { Patient, VitalReading, Alert, DashboardStats } from '@/types'
import { useSupabaseData } from './useSupabaseData'

function rand(min: number, max: number, decimals = 0) {
  const v = Math.random() * (max - min) + min
  return decimals ? parseFloat(v.toFixed(decimals)) : Math.round(v)
}

function makeVital(patientId: string): VitalReading {
  return {
    id: crypto.randomUUID(),
    patient_id: patientId,
    timestamp: new Date().toISOString(),
    heart_rate: rand(62, 98),
    spo2: rand(94, 100),
    systolic_bp: rand(105, 145),
    diastolic_bp: rand(65, 92),
    temperature: rand(36.1, 37.8, 1),
    respiratory_rate: rand(13, 20),
    created_at: new Date().toISOString(),
  }
}

const MOCK_PATIENTS: Patient[] = [
  { id: 'p1', full_name: 'Raj Patel', date_of_birth: '1958-04-12', gender: 'male', blood_type: 'A+', status: 'stable', doctor_id: 'd1', room_number: 'ICU-101', diagnosis: 'Hypertension, T2DM', admission_date: '2024-12-01', created_at: '2024-12-01T08:00:00Z', updated_at: '2025-01-01T08:00:00Z' },
  { id: 'p2', full_name: 'Priya Sharma', date_of_birth: '1945-11-08', gender: 'female', blood_type: 'B+', status: 'warning', doctor_id: 'd1', room_number: 'ICU-102', diagnosis: 'COPD, Heart Failure', admission_date: '2024-12-10', created_at: '2024-12-10T08:00:00Z', updated_at: '2025-01-01T08:00:00Z' },
  { id: 'p3', full_name: 'Arun Kumar', date_of_birth: '1970-06-23', gender: 'male', blood_type: 'O-', status: 'critical', doctor_id: 'd1', room_number: 'ICU-103', diagnosis: 'Acute MI post-intervention', admission_date: '2024-12-15', created_at: '2024-12-15T08:00:00Z', updated_at: '2025-01-01T08:00:00Z' },
  { id: 'p4', full_name: 'Sunita Desai', date_of_birth: '1965-03-17', gender: 'female', blood_type: 'AB+', status: 'stable', doctor_id: 'd1', room_number: 'Ward-204', diagnosis: 'Post-surgery recovery', admission_date: '2025-01-02', created_at: '2025-01-02T08:00:00Z', updated_at: '2025-01-02T08:00:00Z' },
  { id: 'p5', full_name: 'Mohammed Khan', date_of_birth: '1952-09-30', gender: 'male', blood_type: 'O+', status: 'stable', doctor_id: 'd1', room_number: 'Ward-205', diagnosis: 'Chronic Kidney Disease', admission_date: '2025-01-05', created_at: '2025-01-05T08:00:00Z', updated_at: '2025-01-05T08:00:00Z' },
  { id: 'p6', full_name: 'Kavita Singh', date_of_birth: '1963-07-14', gender: 'female', blood_type: 'A-', status: 'warning', doctor_id: 'd1', room_number: 'ICU-104', diagnosis: 'Atrial Fibrillation', admission_date: '2025-01-08', created_at: '2025-01-08T08:00:00Z', updated_at: '2025-01-08T08:00:00Z' },
  { id: 'p7', full_name: 'Deepak Nair', date_of_birth: '1955-02-28', gender: 'male', blood_type: 'B-', status: 'stable', doctor_id: 'd1', room_number: 'Ward-206', diagnosis: 'Hip fracture recovery', admission_date: '2025-01-10', created_at: '2025-01-10T08:00:00Z', updated_at: '2025-01-10T08:00:00Z' },
  { id: 'p8', full_name: 'Anita Joshi', date_of_birth: '1978-11-03', gender: 'female', blood_type: 'O+', status: 'critical', doctor_id: 'd1', room_number: 'ICU-105', diagnosis: 'Sepsis, ICU day 3', admission_date: '2025-01-12', created_at: '2025-01-12T08:00:00Z', updated_at: '2025-01-12T08:00:00Z' },
  { id: 'p9', full_name: 'Ravi Sharma', date_of_birth: '1945-05-19', gender: 'male', blood_type: 'AB-', status: 'stable', doctor_id: 'd1', room_number: 'Ward-207', diagnosis: 'Post-CABG monitoring', admission_date: '2025-01-14', created_at: '2025-01-14T08:00:00Z', updated_at: '2025-01-14T08:00:00Z' },
  { id: 'p10', full_name: 'Preethi Kumar', date_of_birth: '1990-09-22', gender: 'female', blood_type: 'A+', status: 'stable', doctor_id: 'd1', room_number: 'Ward-208', diagnosis: 'Gestational diabetes', admission_date: '2025-01-15', created_at: '2025-01-15T08:00:00Z', updated_at: '2025-01-15T08:00:00Z' },
  { id: 'p11', full_name: 'Aakash Mehta', date_of_birth: '1968-04-07', gender: 'male', blood_type: 'O-', status: 'warning', doctor_id: 'd1', room_number: 'ICU-106', diagnosis: 'COPD exacerbation', admission_date: '2025-01-16', created_at: '2025-01-16T08:00:00Z', updated_at: '2025-01-16T08:00:00Z' },
  { id: 'p12', full_name: 'Sundar Patel', date_of_birth: '1952-12-30', gender: 'male', blood_type: 'B+', status: 'stable', doctor_id: 'd1', room_number: 'Ward-209', diagnosis: 'Type 1 DM management', admission_date: '2025-01-17', created_at: '2025-01-17T08:00:00Z', updated_at: '2025-01-17T08:00:00Z' },
  { id: 'p13', full_name: 'Meera Iyer', date_of_birth: '1971-08-15', gender: 'female', blood_type: 'AB+', status: 'stable', doctor_id: 'd1', room_number: 'Ward-210', diagnosis: 'Hypothyroidism', admission_date: '2025-01-18', created_at: '2025-01-18T08:00:00Z', updated_at: '2025-01-18T08:00:00Z' },
  { id: 'p14', full_name: 'Vikram Bose', date_of_birth: '1948-01-25', gender: 'male', blood_type: 'A+', status: 'critical', doctor_id: 'd1', room_number: 'ICU-107', diagnosis: 'Acute renal failure', admission_date: '2025-01-19', created_at: '2025-01-19T08:00:00Z', updated_at: '2025-01-19T08:00:00Z' },
  { id: 'p15', full_name: 'Nalini Reddy', date_of_birth: '1985-06-11', gender: 'female', blood_type: 'O+', status: 'stable', doctor_id: 'd1', room_number: 'Ward-211', diagnosis: 'Post appendectomy', admission_date: '2025-01-20', created_at: '2025-01-20T08:00:00Z', updated_at: '2025-01-20T08:00:00Z' },
]

const MOCK_ALERTS: Alert[] = [
  { id: 'a1', patient_id: 'p3', patient_name: 'Arun Kumar', severity: 'critical', status: 'active', title: 'Low SpO₂ Detected', message: 'SpO₂ dropped to 88% — below critical threshold of 90%. Immediate intervention required.', vital_type: 'spo2', vital_value: 88, threshold_breached: 90, created_at: new Date(Date.now() - 4 * 60000).toISOString() },
  { id: 'a2', patient_id: 'p2', patient_name: 'Priya Sharma', severity: 'warning', status: 'active', title: 'Elevated Heart Rate', message: 'Heart rate at 112 bpm, exceeding warning threshold. Monitor closely.', vital_type: 'heart_rate', vital_value: 112, threshold_breached: 100, created_at: new Date(Date.now() - 12 * 60000).toISOString() },
  { id: 'a3', patient_id: 'p1', patient_name: 'Raj Patel', severity: 'info', status: 'active', title: 'Scheduled Medication Due', message: 'Metformin 500mg due in 30 minutes. Please prepare dosage.', created_at: new Date(Date.now() - 25 * 60000).toISOString() },
]

// Non-hook version for fallback data
export const getMockData = () => ({
  patients: MOCK_PATIENTS,
  vitals: MOCK_PATIENTS.slice(0, 15).map((p) => makeVital(p.id!)),
  alerts: MOCK_ALERTS
})

export function useMockDashboard() {
  const [vitals, setVitals] = useState<VitalReading[]>([])
  const [useSupabase, setUseSupabase] = useState(false)
  const [isSupabaseLoading, setIsSupabaseLoading] = useState(true)
  const supabaseData = useSupabaseData()

  // Check if Supabase is properly configured
  useEffect(() => {
    const checkSupabaseConfig = async () => {
      setIsSupabaseLoading(true)
      try {
        // Try to fetch patients to test connection
        await supabaseData.fetchPatients()
        setUseSupabase(true)
        console.log('✅ Using Supabase database')
      } catch (err) {
        console.log('⚠️ Supabase not available, using mock data')
        setUseSupabase(false)
      } finally {
        setIsSupabaseLoading(false)
      }
    }

    checkSupabaseConfig()
  }, [supabaseData])

  // Simulate real-time vitals every 5 seconds (only for mock data)
  useEffect(() => {
    if (useSupabase) return // Don't simulate if using real data

    const interval = setInterval(() => {
      const newVitals = MOCK_PATIENTS.slice(0, 15).map((p) => makeVital(p.id!))
      setVitals((prev) => [...newVitals, ...prev.slice(0, 85)])
    }, 5000)
    return () => clearInterval(interval)
  }, [useSupabase])

  // Calculate stats based on data source
  const stats: DashboardStats = useSupabase ? {
    total_patients: supabaseData.patients.length,
    critical_patients: supabaseData.patients.filter((p: Patient) => p.status === 'critical').length,
    warning_patients: supabaseData.patients.filter((p: Patient) => p.status === 'warning').length,
    stable_patients: supabaseData.patients.filter((p: Patient) => p.status === 'stable').length,
    active_alerts: supabaseData.alerts.filter((a: Alert) => a.status === 'active').length,
    system_uptime: 99.9,
    monitoring_coverage: 100,
    early_detection_rate: 87,
  } : {
    total_patients: 10247,
    critical_patients: MOCK_PATIENTS.filter((p: Patient) => p.status === 'critical').length,
    warning_patients: MOCK_PATIENTS.filter((p: Patient) => p.status === 'warning').length,
    stable_patients: MOCK_PATIENTS.filter((p: Patient) => p.status === 'stable').length,
    active_alerts: MOCK_ALERTS.length,
    system_uptime: 99.9,
    monitoring_coverage: 100,
    early_detection_rate: 87,
  }

  // Return data from appropriate source
  if (isSupabaseLoading) {
    return {
      patients: [],
      vitals: [],
      alerts: [],
      stats: {
        total_patients: 0,
        critical_patients: 0,
        warning_patients: 0,
        stable_patients: 0,
        active_alerts: 0,
        system_uptime: 0,
        monitoring_coverage: 0,
        early_detection_rate: 0,
      },
      loading: true,
      error: null
    }
  }

  if (useSupabase) {
    return {
      patients: supabaseData.patients,
      vitals: supabaseData.vitals,
      alerts: supabaseData.alerts,
      stats,
      loading: supabaseData.loading,
      error: supabaseData.error,
      // Expose Supabase operations
      createPatient: supabaseData.createPatient,
      updatePatient: supabaseData.updatePatient,
      deletePatient: supabaseData.deletePatient,
      addVital: supabaseData.addVital,
      createAlert: supabaseData.createAlert,
      updateAlertStatus: supabaseData.updateAlertStatus,
      subscribeToVitals: supabaseData.subscribeToVitals,
      subscribeToAlerts: supabaseData.subscribeToAlerts
    }
  } else {
    return {
      patients: MOCK_PATIENTS,
      vitals,
      alerts: MOCK_ALERTS,
      stats,
      loading: false,
      error: null
    }
  }
}
