/**
 * Supabase service for frontend data operations
 * Handles all database operations using Supabase client
 */

import { supabase } from '@/lib/supabase'
import { 
  Patient, PatientCreate, PatientUpdate,
  Doctor, DoctorCreate, DoctorUpdate,
  Appointment, AppointmentCreate, AppointmentUpdate,
  Vitals, VitalsCreate, VitalsUpdate,
  Alert, AlertCreate, AlertUpdate,
  AppointmentStatus, AlertStatus, PatientStatus,
  DashboardStats
} from '@/types/supabase'

export class SupabaseService {
  // Patient Operations
  static async createPatient(patient: PatientCreate): Promise<Patient> {
    try {
      const { data, error } = await supabase
        .from('patients')
        .insert(patient)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating patient:', error)
      throw error
    }
  }

  static async getPatient(patientId: string): Promise<Patient | null> {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error getting patient:', error)
      return null
    }
  }

  static async getPatients(
    skip: number = 0, 
    limit: number = 100, 
    status?: PatientStatus
  ): Promise<Patient[]> {
    try {
      let query = supabase
        .from('patients')
        .select('*')
      
      if (status) {
        query = query.eq('status', status)
      }
      
      const { data, error } = await query
        .range(skip, skip + limit - 1)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting patients:', error)
      throw error
    }
  }

  static async updatePatient(
    patientId: string, 
    patientUpdate: PatientUpdate
  ): Promise<Patient | null> {
    try {
      const updateData = {
        ...patientUpdate,
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('patients')
        .update(updateData)
        .eq('id', patientId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error updating patient:', error)
      throw error
    }
  }

  static async deletePatient(patientId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', patientId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error deleting patient:', error)
      throw error
    }
  }

  // Doctor Operations
  static async createDoctor(doctor: DoctorCreate): Promise<Doctor> {
    try {
      const { data, error } = await supabase
        .from('doctors')
        .insert(doctor)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating doctor:', error)
      throw error
    }
  }

  static async getDoctor(doctorId: string): Promise<Doctor | null> {
    try {
      const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .eq('id', doctorId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error getting doctor:', error)
      return null
    }
  }

  static async getDoctors(skip: number = 0, limit: number = 100): Promise<Doctor[]> {
    try {
      const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .range(skip, skip + limit - 1)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting doctors:', error)
      throw error
    }
  }

  static async updateDoctor(
    doctorId: string, 
    doctorUpdate: DoctorUpdate
  ): Promise<Doctor | null> {
    try {
      const updateData = {
        ...doctorUpdate,
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('doctors')
        .update(updateData)
        .eq('id', doctorId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error updating doctor:', error)
      throw error
    }
  }

  // Appointment Operations
  static async createAppointment(appointment: AppointmentCreate): Promise<Appointment> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert(appointment)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating appointment:', error)
      throw error
    }
  }

  static async getAppointment(appointmentId: string): Promise<Appointment | null> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('id', appointmentId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error getting appointment:', error)
      return null
    }
  }

  static async getAppointments(
    skip: number = 0,
    limit: number = 100,
    status?: AppointmentStatus,
    doctorId?: string,
    patientId?: string
  ): Promise<Appointment[]> {
    try {
      let query = supabase
        .from('appointments')
        .select('*')
      
      if (status) {
        query = query.eq('status', status)
      }
      if (doctorId) {
        query = query.eq('doctor_id', doctorId)
      }
      if (patientId) {
        query = query.eq('patient_id', patientId)
      }
      
      const { data, error } = await query
        .range(skip, skip + limit - 1)
        .order('appointment_date', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting appointments:', error)
      throw error
    }
  }

  static async getTodayAppointments(): Promise<Appointment[]> {
    try {
      const today = new Date().toISOString().split('T')[0]
      
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('appointment_date', today)
        .order('appointment_time', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting today appointments:', error)
      throw error
    }
  }

  static async updateAppointment(
    appointmentId: string, 
    appointmentUpdate: AppointmentUpdate
  ): Promise<Appointment | null> {
    try {
      const updateData = {
        ...appointmentUpdate,
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('appointments')
        .update(updateData)
        .eq('id', appointmentId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error updating appointment:', error)
      throw error
    }
  }

  static async deleteAppointment(appointmentId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error deleting appointment:', error)
      throw error
    }
  }

  // Vitals Operations
  static async createVitals(vitals: VitalsCreate): Promise<Vitals> {
    try {
      const { data, error } = await supabase
        .from('vitals')
        .insert(vitals)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating vitals:', error)
      throw error
    }
  }

  static async getVitals(
    patientId: string, 
    skip: number = 0, 
    limit: number = 100
  ): Promise<Vitals[]> {
    try {
      const { data, error } = await supabase
        .from('vitals')
        .select('*')
        .eq('patient_id', patientId)
        .range(skip, skip + limit - 1)
        .order('timestamp', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting vitals:', error)
      throw error
    }
  }

  static async getLatestVitals(patientId: string): Promise<Vitals | null> {
    try {
      const { data, error } = await supabase
        .from('vitals')
        .select('*')
        .eq('patient_id', patientId)
        .order('timestamp', { ascending: false })
        .limit(1)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error getting latest vitals:', error)
      return null
    }
  }

  // Alert Operations
  static async createAlert(alert: AlertCreate): Promise<Alert> {
    try {
      const { data, error } = await supabase
        .from('alerts')
        .insert(alert)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating alert:', error)
      throw error
    }
  }

  static async getAlerts(
    skip: number = 0,
    limit: number = 100,
    status?: AlertStatus,
    severity?: string,
    patientId?: string
  ): Promise<Alert[]> {
    try {
      let query = supabase
        .from('alerts')
        .select('*')
      
      if (status) {
        query = query.eq('status', status)
      }
      if (severity) {
        query = query.eq('severity', severity)
      }
      if (patientId) {
        query = query.eq('patient_id', patientId)
      }
      
      const { data, error } = await query
        .range(skip, skip + limit - 1)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting alerts:', error)
      throw error
    }
  }

  static async updateAlert(
    alertId: string, 
    alertUpdate: AlertUpdate
  ): Promise<Alert | null> {
    try {
      const { data, error } = await supabase
        .from('alerts')
        .update(alertUpdate)
        .eq('id', alertId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error updating alert:', error)
      throw error
    }
  }

  static async acknowledgeAlert(
    alertId: string, 
    acknowledgedBy: string
  ): Promise<Alert | null> {
    try {
      const updateData = {
        status: AlertStatus.ACKNOWLEDGED,
        acknowledged_by: acknowledgedBy,
        acknowledged_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('alerts')
        .update(updateData)
        .eq('id', alertId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error acknowledging alert:', error)
      throw error
    }
  }

  static async resolveAlert(alertId: string): Promise<Alert | null> {
    try {
      const updateData = {
        status: AlertStatus.RESOLVED,
        resolved_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('alerts')
        .update(updateData)
        .eq('id', alertId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error resolving alert:', error)
      throw error
    }
  }

  // Dashboard Statistics
  static async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Get patient statistics
      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select('status')

      if (patientsError) throw patientsError

      const patientCounts = patientsData?.reduce((acc, patient) => {
        acc[patient.status] = (acc[patient.status] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      // Get appointment statistics
      const { data: appointmentsData, error: appointmentsError } = await supabase
        .from('appointments')
        .select('status, appointment_date')

      if (appointmentsError) throw appointmentsError

      const appointmentCounts = appointmentsData?.reduce((acc, appointment) => {
        acc[appointment.status] = (acc[appointment.status] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      const today = new Date().toISOString().split('T')[0]
      const todayAppointments = appointmentsData?.filter(
        appointment => appointment.appointment_date === today
      ).length || 0

      // Get alert statistics
      const { data: alertsData, error: alertsError } = await supabase
        .from('alerts')
        .select('status, severity')

      if (alertsError) throw alertsError

      const alertCounts = alertsData?.reduce(
        (acc, alert) => {
          acc.status[alert.status] = (acc.status[alert.status] || 0) + 1
          acc.severity[alert.severity] = (acc.severity[alert.severity] || 0) + 1
          return acc
        },
        { status: {}, severity: {} } as { status: Record<string, number>; severity: Record<string, number> }
      ) || { status: {}, severity: {} }

      return {
        patients: {
          total_patients: patientsData?.length || 0,
          stable_patients: patientCounts.stable || 0,
          warning_patients: patientCounts.warning || 0,
          critical_patients: patientCounts.critical || 0,
          inactive_patients: patientCounts.inactive || 0
        },
        appointments: {
          total_appointments: appointmentsData?.length || 0,
          pending_appointments: appointmentCounts.Pending || 0,
          confirmed_appointments: appointmentCounts.Confirmed || 0,
          completed_appointments: appointmentCounts.Completed || 0,
          cancelled_appointments: appointmentCounts.Cancelled || 0,
          today_appointments: todayAppointments
        },
        alerts: {
          total_alerts: alertsData?.length || 0,
          active_alerts: alertCounts.status.active || 0,
          acknowledged_alerts: alertCounts.status.acknowledged || 0,
          resolved_alerts: alertCounts.status.resolved || 0,
          critical_alerts: alertCounts.severity.critical || 0,
          warning_alerts: alertCounts.severity.warning || 0
        },
        doctor_wise_appointments: [],
        patient_wise_appointments: []
      }
    } catch (error) {
      console.error('Error getting dashboard stats:', error)
      throw error
    }
  }
}

export default SupabaseService
