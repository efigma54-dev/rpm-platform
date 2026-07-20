"""
Pydantic schemas for Appointment operations
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime, date, time
from enum import Enum

class AppointmentStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"

class AppointmentType(str, Enum):
    IN_PERSON = "in_person"
    TELEMEDICINE = "telemedicine"
    FOLLOW_UP = "follow_up"

class AppointmentBase(BaseModel):
    doctor_id: str = Field(..., description="ID of doctor")
    patient_id: str = Field(..., description="ID of patient")
    appointment_date: date = Field(..., description="Appointment date (YYYY-MM-DD)")
    appointment_time: time = Field(..., description="Appointment time (HH:MM)")
    notes: Optional[str] = Field(None, max_length=1000, description="Additional notes for appointment")
    status: AppointmentStatus = AppointmentStatus.PENDING
    appointment_type: AppointmentType = AppointmentType.IN_PERSON
    reason_for_visit: Optional[str] = Field(None, max_length=500, description="Reason for visit")
    symptoms: Optional[List[str]] = Field(default_factory=list, description="List of symptoms")

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentUpdate(BaseModel):
    doctor_id: Optional[str] = Field(None, description="ID of doctor")
    patient_id: Optional[str] = Field(None, description="ID of patient")
    appointment_date: Optional[date] = Field(None, description="Appointment date (YYYY-MM-DD)")
    appointment_time: Optional[time] = Field(None, description="Appointment time (HH:MM)")
    notes: Optional[str] = Field(None, max_length=1000, description="Additional notes for appointment")
    status: Optional[AppointmentStatus] = None
    appointment_type: Optional[AppointmentType] = None
    reason_for_visit: Optional[str] = Field(None, max_length=500, description="Reason for visit")
    symptoms: Optional[List[str]] = None
    doctor_notes: Optional[str] = Field(None, max_length=1000, description="Doctor's notes after appointment")
    prescription: Optional[str] = Field(None, max_length=2000, description="Prescription details")
    follow_up_required: Optional[bool] = None
    follow_up_date: Optional[date] = None
    cancellation_reason: Optional[str] = Field(None, max_length=500, description="Reason for cancellation")

class AppointmentResponse(AppointmentBase):
    id: str
    created_at: datetime
    updated_at: datetime
    
    # Additional fields from joins
    doctor_name: Optional[str] = None
    patient_name: Optional[str] = None
    doctor_specialization: Optional[str] = None
    patient_phone: Optional[str] = None

    class Config:
        from_attributes = True

class AppointmentListResponse(BaseModel):
    data: List[AppointmentResponse]
    total: int
    skip: int
    limit: int

class AvailableSlot(BaseModel):
    date: date
    time: time
    available: bool = True
    doctor_id: str
    doctor_name: Optional[str] = None

class AvailableSlotsResponse(BaseModel):
    doctor_id: str
    doctor_name: Optional[str] = None
    available_slots: List[AvailableSlot]
    booked_slots: List[AvailableSlot]

class AppointmentStatistics(BaseModel):
    total_appointments: int
    today_appointments: int
    upcoming_appointments: int
    completed_appointments: int
    cancelled_appointments: int
    pending_appointments: int
    confirmed_appointments: int

class DoctorAppointmentSummary(BaseModel):
    doctor_id: str
    doctor_name: str
    specialization: Optional[str] = None
    total_appointments: int
    today_appointments: int
    upcoming_appointments: int
    available_slots_today: int

class PatientAppointmentSummary(BaseModel):
    patient_id: str
    patient_name: str
    total_appointments: int
    upcoming_appointments: int
    completed_appointments: int
    cancelled_appointments: int
