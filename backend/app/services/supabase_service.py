"""
Supabase database service for RPM Platform
Handles all database operations using Supabase client
"""

import logging
from typing import List, Optional, Dict, Any, Union
from uuid import UUID
from datetime import datetime, date, time
from ..core.supabase import get_supabase_client
from ..models.supabase_models import (
    Patient, PatientCreate, PatientUpdate,
    Doctor, DoctorCreate, DoctorUpdate,
    Appointment, AppointmentCreate, AppointmentUpdate,
    Vitals, VitalsCreate, VitalsUpdate,
    Alert, AlertCreate, AlertUpdate,
    AppointmentStatus, AlertStatus, PatientStatus,
    PatientWithRelations, AppointmentWithRelations, 
    VitalsWithRelations, AlertWithRelations,
    DashboardStats, PatientStats, AppointmentStats, AlertStats
)

logger = logging.getLogger(__name__)

class SupabaseService:
    """Service class for Supabase database operations"""
    
    def __init__(self):
        self.client = get_supabase_client()
    
    # Patient Operations
    async def create_patient(self, patient: PatientCreate) -> Patient:
        """Create a new patient"""
        try:
            response = self.client.table('patients').insert(patient.dict()).execute()
            if response.data:
                return Patient(**response.data[0])
            raise Exception("Failed to create patient")
        except Exception as e:
            logger.error(f"Error creating patient: {str(e)}")
            raise
    
    async def get_patient(self, patient_id: UUID) -> Optional[Patient]:
        """Get patient by ID"""
        try:
            response = self.client.table('patients').select('*').eq('id', str(patient_id)).execute()
            if response.data:
                return Patient(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error getting patient {patient_id}: {str(e)}")
            raise
    
    async def get_patients(self, skip: int = 0, limit: int = 100, status: Optional[PatientStatus] = None) -> List[Patient]:
        """Get list of patients with optional filtering"""
        try:
            query = self.client.table('patients').select('*')
            
            if status:
                query = query.eq('status', status.value)
                
            response = query.range(skip, skip + limit - 1).execute()
            return [Patient(**item) for item in response.data]
        except Exception as e:
            logger.error(f"Error getting patients: {str(e)}")
            raise
    
    async def update_patient(self, patient_id: UUID, patient_update: PatientUpdate) -> Optional[Patient]:
        """Update patient information"""
        try:
            update_data = {k: v for k, v in patient_update.dict().items() if v is not None}
            update_data['updated_at'] = datetime.utcnow().isoformat()
            
            response = self.client.table('patients').update(update_data).eq('id', str(patient_id)).execute()
            if response.data:
                return Patient(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error updating patient {patient_id}: {str(e)}")
            raise
    
    async def delete_patient(self, patient_id: UUID) -> bool:
        """Delete patient by ID"""
        try:
            response = self.client.table('patients').delete().eq('id', str(patient_id)).execute()
            return len(response.data) > 0
        except Exception as e:
            logger.error(f"Error deleting patient {patient_id}: {str(e)}")
            raise
    
    # Doctor Operations
    async def create_doctor(self, doctor: DoctorCreate) -> Doctor:
        """Create a new doctor"""
        try:
            response = self.client.table('doctors').insert(doctor.dict()).execute()
            if response.data:
                return Doctor(**response.data[0])
            raise Exception("Failed to create doctor")
        except Exception as e:
            logger.error(f"Error creating doctor: {str(e)}")
            raise
    
    async def get_doctor(self, doctor_id: UUID) -> Optional[Doctor]:
        """Get doctor by ID"""
        try:
            response = self.client.table('doctors').select('*').eq('id', str(doctor_id)).execute()
            if response.data:
                return Doctor(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error getting doctor {doctor_id}: {str(e)}")
            raise
    
    async def get_doctors(self, skip: int = 0, limit: int = 100) -> List[Doctor]:
        """Get list of doctors"""
        try:
            response = self.client.table('doctors').select('*').range(skip, skip + limit - 1).execute()
            return [Doctor(**item) for item in response.data]
        except Exception as e:
            logger.error(f"Error getting doctors: {str(e)}")
            raise
    
    async def update_doctor(self, doctor_id: UUID, doctor_update: DoctorUpdate) -> Optional[Doctor]:
        """Update doctor information"""
        try:
            update_data = {k: v for k, v in doctor_update.dict().items() if v is not None}
            update_data['updated_at'] = datetime.utcnow().isoformat()
            
            response = self.client.table('doctors').update(update_data).eq('id', str(doctor_id)).execute()
            if response.data:
                return Doctor(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error updating doctor {doctor_id}: {str(e)}")
            raise
    
    # Appointment Operations
    async def create_appointment(self, appointment: AppointmentCreate) -> Appointment:
        """Create a new appointment"""
        try:
            response = self.client.table('appointments').insert(appointment.dict()).execute()
            if response.data:
                return Appointment(**response.data[0])
            raise Exception("Failed to create appointment")
        except Exception as e:
            logger.error(f"Error creating appointment: {str(e)}")
            raise
    
    async def get_appointment(self, appointment_id: UUID) -> Optional[Appointment]:
        """Get appointment by ID"""
        try:
            response = self.client.table('appointments').select('*').eq('id', str(appointment_id)).execute()
            if response.data:
                return Appointment(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error getting appointment {appointment_id}: {str(e)}")
            raise
    
    async def get_appointments(self, skip: int = 0, limit: int = 100, status: Optional[AppointmentStatus] = None, 
                              doctor_id: Optional[UUID] = None, patient_id: Optional[UUID] = None) -> List[Appointment]:
        """Get list of appointments with filtering"""
        try:
            query = self.client.table('appointments').select('*')
            
            if status:
                query = query.eq('status', status.value)
            if doctor_id:
                query = query.eq('doctor_id', str(doctor_id))
            if patient_id:
                query = query.eq('patient_id', str(patient_id))
                
            response = query.range(skip, skip + limit - 1).execute()
            return [Appointment(**item) for item in response.data]
        except Exception as e:
            logger.error(f"Error getting appointments: {str(e)}")
            raise
    
    async def get_today_appointments(self) -> List[Appointment]:
        """Get today's appointments"""
        try:
            today = date.today().isoformat()
            response = self.client.table('appointments').select('*').eq('appointment_date', today).execute()
            return [Appointment(**item) for item in response.data]
        except Exception as e:
            logger.error(f"Error getting today's appointments: {str(e)}")
            raise
    
    async def update_appointment(self, appointment_id: UUID, appointment_update: AppointmentUpdate) -> Optional[Appointment]:
        """Update appointment information"""
        try:
            update_data = {k: v for k, v in appointment_update.dict().items() if v is not None}
            update_data['updated_at'] = datetime.utcnow().isoformat()
            
            response = self.client.table('appointments').update(update_data).eq('id', str(appointment_id)).execute()
            if response.data:
                return Appointment(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error updating appointment {appointment_id}: {str(e)}")
            raise
    
    async def delete_appointment(self, appointment_id: UUID) -> bool:
        """Delete appointment by ID"""
        try:
            response = self.client.table('appointments').delete().eq('id', str(appointment_id)).execute()
            return len(response.data) > 0
        except Exception as e:
            logger.error(f"Error deleting appointment {appointment_id}: {str(e)}")
            raise
    
    # Vitals Operations
    async def create_vitals(self, vitals: VitalsCreate) -> Vitals:
        """Create new vitals record"""
        try:
            response = self.client.table('vitals').insert(vitals.dict()).execute()
            if response.data:
                return Vitals(**response.data[0])
            raise Exception("Failed to create vitals")
        except Exception as e:
            logger.error(f"Error creating vitals: {str(e)}")
            raise
    
    async def get_vitals(self, patient_id: UUID, skip: int = 0, limit: int = 100) -> List[Vitals]:
        """Get vitals for a patient"""
        try:
            response = self.client.table('vitals').select('*').eq('patient_id', str(patient_id)).order('timestamp', desc=True).range(skip, skip + limit - 1).execute()
            return [Vitals(**item) for item in response.data]
        except Exception as e:
            logger.error(f"Error getting vitals for patient {patient_id}: {str(e)}")
            raise
    
    async def get_latest_vitals(self, patient_id: UUID) -> Optional[Vitals]:
        """Get latest vitals for a patient"""
        try:
            response = self.client.table('vitals').select('*').eq('patient_id', str(patient_id)).order('timestamp', desc=True).limit(1).execute()
            if response.data:
                return Vitals(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error getting latest vitals for patient {patient_id}: {str(e)}")
            raise
    
    # Alert Operations
    async def create_alert(self, alert: AlertCreate) -> Alert:
        """Create a new alert"""
        try:
            response = self.client.table('alerts').insert(alert.dict()).execute()
            if response.data:
                return Alert(**response.data[0])
            raise Exception("Failed to create alert")
        except Exception as e:
            logger.error(f"Error creating alert: {str(e)}")
            raise
    
    async def get_alerts(self, skip: int = 0, limit: int = 100, status: Optional[AlertStatus] = None,
                        severity: Optional[str] = None, patient_id: Optional[UUID] = None) -> List[Alert]:
        """Get list of alerts with filtering"""
        try:
            query = self.client.table('alerts').select('*')
            
            if status:
                query = query.eq('status', status.value)
            if severity:
                query = query.eq('severity', severity)
            if patient_id:
                query = query.eq('patient_id', str(patient_id))
                
            response = query.order('created_at', desc=True).range(skip, skip + limit - 1).execute()
            return [Alert(**item) for item in response.data]
        except Exception as e:
            logger.error(f"Error getting alerts: {str(e)}")
            raise
    
    async def update_alert(self, alert_id: UUID, alert_update: AlertUpdate) -> Optional[Alert]:
        """Update alert information"""
        try:
            update_data = {k: v for k, v in alert_update.dict().items() if v is not None}
            
            response = self.client.table('alerts').update(update_data).eq('id', str(alert_id)).execute()
            if response.data:
                return Alert(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error updating alert {alert_id}: {str(e)}")
            raise
    
    async def acknowledge_alert(self, alert_id: UUID, acknowledged_by: UUID) -> Optional[Alert]:
        """Acknowledge an alert"""
        try:
            update_data = {
                'status': AlertStatus.ACKNOWLEDGED.value,
                'acknowledged_by': str(acknowledged_by),
                'acknowledged_at': datetime.utcnow().isoformat()
            }
            
            response = self.client.table('alerts').update(update_data).eq('id', str(alert_id)).execute()
            if response.data:
                return Alert(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error acknowledging alert {alert_id}: {str(e)}")
            raise
    
    async def resolve_alert(self, alert_id: UUID) -> Optional[Alert]:
        """Resolve an alert"""
        try:
            update_data = {
                'status': AlertStatus.RESOLVED.value,
                'resolved_at': datetime.utcnow().isoformat()
            }
            
            response = self.client.table('alerts').update(update_data).eq('id', str(alert_id)).execute()
            if response.data:
                return Alert(**response.data[0])
            return None
        except Exception as e:
            logger.error(f"Error resolving alert {alert_id}: {str(e)}")
            raise
    
    # Dashboard Statistics
    async def get_dashboard_stats(self) -> DashboardStats:
        """Get dashboard statistics"""
        try:
            # Get patient statistics
            patients_response = self.client.table('patients').select('status', count='exact').execute()
            patient_counts = {}
            for item in patients_response.data:
                status = item.get('status', 'unknown')
                patient_counts[status] = patient_counts.get(status, 0) + 1
            
            patient_stats = PatientStats(
                total_patients=patients_response.count or 0,
                stable_patients=patient_counts.get('stable', 0),
                warning_patients=patient_counts.get('warning', 0),
                critical_patients=patient_counts.get('critical', 0),
                inactive_patients=patient_counts.get('inactive', 0)
            )
            
            # Get appointment statistics
            appointments_response = self.client.table('appointments').select('status', count='exact').execute()
            appointment_counts = {}
            for item in appointments_response.data:
                status = item.get('status', 'unknown')
                appointment_counts[status] = appointment_counts.get(status, 0) + 1
            
            today = date.today().isoformat()
            today_response = self.client.table('appointments').select('count', count='exact').eq('appointment_date', today).execute()
            
            appointment_stats = AppointmentStats(
                total_appointments=appointments_response.count or 0,
                pending_appointments=appointment_counts.get('Pending', 0),
                confirmed_appointments=appointment_counts.get('Confirmed', 0),
                completed_appointments=appointment_counts.get('Completed', 0),
                cancelled_appointments=appointment_counts.get('Cancelled', 0),
                today_appointments=today_response.count or 0
            )
            
            # Get alert statistics
            alerts_response = self.client.table('alerts').select('status, severity', count='exact').execute()
            alert_counts = {'status': {}, 'severity': {}}
            for item in alerts_response.data:
                status = item.get('status', 'unknown')
                severity = item.get('severity', 'unknown')
                alert_counts['status'][status] = alert_counts['status'].get(status, 0) + 1
                alert_counts['severity'][severity] = alert_counts['severity'].get(severity, 0) + 1
            
            alert_stats = AlertStats(
                total_alerts=alerts_response.count or 0,
                active_alerts=alert_counts['status'].get('active', 0),
                acknowledged_alerts=alert_counts['status'].get('acknowledged', 0),
                resolved_alerts=alert_counts['status'].get('resolved', 0),
                critical_alerts=alert_counts['severity'].get('critical', 0),
                warning_alerts=alert_counts['severity'].get('warning', 0)
            )
            
            # Get doctor-wise appointments (simplified)
            doctor_appointments_response = self.client.table('doctor_wise_appointments').select('*').execute()
            doctor_wise_appointments = doctor_appointments_response.data
            
            # Get patient-wise appointments (simplified)
            patient_appointments_response = self.client.table('patient_wise_appointments').select('*').execute()
            patient_wise_appointments = patient_appointments_response.data
            
            return DashboardStats(
                patients=patient_stats,
                appointments=appointment_stats,
                alerts=alert_stats,
                doctor_wise_appointments=doctor_wise_appointments,
                patient_wise_appointments=patient_wise_appointments
            )
        except Exception as e:
            logger.error(f"Error getting dashboard stats: {str(e)}")
            raise

# Global service instance
supabase_service = SupabaseService()
