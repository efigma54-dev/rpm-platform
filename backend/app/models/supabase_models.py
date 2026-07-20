"""
Supabase database models for RPM Platform
Pydantic models for all database tables
"""

from datetime import datetime, date, time, timezone
from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict, field_validator
from enum import Enum


class AppointmentStatus(str, Enum):
    PENDING = "Pending"
    CONFIRMED = "Confirmed"
    CANCELLED = "Cancelled"
    COMPLETED = "Completed"
    NO_SHOW = "No Show"


class AlertSeverity(str, Enum):
    CRITICAL = "critical"
    WARNING = "warning"
    INFO = "info"


class AlertStatus(str, Enum):
    ACTIVE = "active"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"


class Gender(str, Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class PatientStatus(str, Enum):
    STABLE = "stable"
    WARNING = "warning"
    CRITICAL = "critical"
    INACTIVE = "inactive"


# Base Models
class BaseSupabaseModel(BaseModel):
    """Base model for all Supabase tables"""
    id: Optional[UUID] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# Patient Models
class PatientBase(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=255)
    date_of_birth: date
    gender: Gender
    blood_type: Optional[str] = None
    status: PatientStatus = PatientStatus.STABLE
    doctor_id: Optional[UUID] = None
    room_number: Optional[str] = None
    diagnosis: Optional[str] = None
    admission_date: date = Field(default_factory=date.today)
    avatar_url: Optional[str] = None
    contact_phone: Optional[str] = None
    emergency_contact: Optional[str] = None

    @field_validator('contact_phone')
    @classmethod
    def validate_phone(cls, v):
        if v and not v.replace('+', '').replace('-', '').replace(' ', '').isdigit():
            raise ValueError('Phone number must contain only digits')
        return v


class PatientCreate(PatientBase):
    pass


class PatientUpdate(BaseModel):
    full_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    blood_type: Optional[str] = None
    status: Optional[PatientStatus] = None
    doctor_id: Optional[UUID] = None
    room_number: Optional[str] = None
    diagnosis: Optional[str] = None
    admission_date: Optional[date] = None
    avatar_url: Optional[str] = None
    contact_phone: Optional[str] = None
    emergency_contact: Optional[str] = None


class Patient(BaseSupabaseModel, PatientBase):
    pass


# Doctor Models
class DoctorBase(BaseModel):
    full_name: Optional[str] = None
    # Additional doctor fields can be added here


class DoctorCreate(DoctorBase):
    id: UUID  # Auth user ID


class DoctorUpdate(BaseModel):
    full_name: Optional[str] = None


class Doctor(BaseSupabaseModel, DoctorBase):
    id: UUID  # Auth user ID


# Appointment Models
class AppointmentBase(BaseModel):
    patient_id: UUID
    doctor_id: UUID
    appointment_date: date
    appointment_time: time
    status: AppointmentStatus = AppointmentStatus.PENDING
    notes: Optional[str] = None

    @field_validator('appointment_date')
    @classmethod
    def validate_appointment_date(cls, v):
        if v < date.today():
            raise ValueError('Appointment date cannot be in the past')
        return v


class AppointmentCreate(AppointmentBase):
    pass


class AppointmentUpdate(BaseModel):
    patient_id: Optional[UUID] = None
    doctor_id: Optional[UUID] = None
    appointment_date: Optional[date] = None
    appointment_time: Optional[time] = None
    status: Optional[AppointmentStatus] = None
    notes: Optional[str] = None


class Appointment(BaseSupabaseModel, AppointmentBase):
    pass


# Vitals Models
class VitalsBase(BaseModel):
    patient_id: UUID
    heart_rate: float = Field(..., gt=0, le=300)  # Normal range: 60-100 bpm
    spo2: float = Field(..., ge=0, le=100)  # Normal range: 95-100%
    systolic_bp: float = Field(..., gt=0, le=300)  # Normal range: 90-120 mmHg
    diastolic_bp: float = Field(..., gt=0, le=200)  # Normal range: 60-80 mmHg
    temperature: float = Field(..., ge=30, le=45)  # Normal range: 36.1-37.2°C
    respiratory_rate: float = Field(..., gt=0, le=60)  # Normal range: 12-20 breaths/min
    timestamp: Optional[datetime] = None

    @field_validator('timestamp')
    @classmethod
    def set_timestamp(cls, v):
        return v or datetime.now(timezone.utc)


class VitalsCreate(VitalsBase):
    pass


class VitalsUpdate(BaseModel):
    heart_rate: Optional[float] = None
    spo2: Optional[float] = None
    systolic_bp: Optional[float] = None
    diastolic_bp: Optional[float] = None
    temperature: Optional[float] = None
    respiratory_rate: Optional[float] = None
    timestamp: Optional[datetime] = None


class Vitals(BaseSupabaseModel, VitalsBase):
    pass


# Alert Models
class AlertBase(BaseModel):
    patient_id: UUID
    severity: AlertSeverity
    status: AlertStatus = AlertStatus.ACTIVE
    title: str = Field(..., min_length=1, max_length=255)
    message: str = Field(..., min_length=1, max_length=1000)
    vital_type: Optional[str] = None
    vital_value: Optional[float] = None
    threshold_breached: Optional[float] = None
    acknowledged_by: Optional[UUID] = None
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None


class AlertCreate(AlertBase):
    pass


class AlertUpdate(BaseModel):
    patient_id: Optional[UUID] = None
    severity: Optional[AlertSeverity] = None
    status: Optional[AlertStatus] = None
    title: Optional[str] = None
    message: Optional[str] = None
    vital_type: Optional[str] = None
    vital_value: Optional[float] = None
    threshold_breached: Optional[float] = None
    acknowledged_by: Optional[UUID] = None
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None


class Alert(BaseSupabaseModel, AlertBase):
    pass


# Response Models with Relationships
class PatientWithRelations(Patient):
    doctor: Optional[Doctor] = None
    vitals: List[Vitals] = []
    appointments: List[Appointment] = []
    alerts: List[Alert] = []


class DoctorWithRelations(Doctor):
    patients: List[Patient] = []
    appointments: List[Appointment] = []


class AppointmentWithRelations(Appointment):
    patient: Optional[Patient] = None
    doctor: Optional[Doctor] = None


class VitalsWithRelations(Vitals):
    patient: Optional[Patient] = None


class AlertWithRelations(Alert):
    patient: Optional[Patient] = None
    acknowledged_by_user: Optional[Dict[str, Any]] = None


# Statistics Models
class PatientStats(BaseModel):
    total_patients: int
    stable_patients: int
    warning_patients: int
    critical_patients: int
    inactive_patients: int


class AppointmentStats(BaseModel):
    total_appointments: int
    pending_appointments: int
    confirmed_appointments: int
    completed_appointments: int
    cancelled_appointments: int
    today_appointments: int


class AlertStats(BaseModel):
    total_alerts: int
    active_alerts: int
    acknowledged_alerts: int
    resolved_alerts: int
    critical_alerts: int
    warning_alerts: int


class DashboardStats(BaseModel):
    patients: PatientStats
    appointments: AppointmentStats
    alerts: AlertStats
    doctor_wise_appointments: List[Dict[str, Any]]
    patient_wise_appointments: List[Dict[str, Any]]
