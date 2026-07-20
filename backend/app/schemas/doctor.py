"""
Pydantic schemas for Doctor operations
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime, time

class DoctorBase(BaseModel):
    user_id: str = Field(..., description="User ID associated with doctor")
    medical_license_number: str = Field(..., min_length=5, max_length=50, description="Medical license number")
    specialization: str = Field(..., min_length=2, max_length=100, description="Doctor's specialization")
    department: Optional[str] = Field(None, max_length=100, description="Department")
    years_of_experience: Optional[int] = Field(None, ge=0, le=70, description="Years of experience")
    education: Optional[List[str]] = Field(default_factory=list, description="Education background")
    certifications: Optional[List[str]] = Field(default_factory=list, description="Professional certifications")
    consultation_fee: Optional[float] = Field(0.0, ge=0, description="Consultation fee")
    available_days: Optional[List[str]] = Field(default_factory=list, description="Available days of week")
    available_time_start: Optional[time] = Field(time(9, 0), description="Start of available time")
    available_time_end: Optional[time] = Field(time(17, 0), description="End of available time")
    appointment_duration: Optional[int] = Field(30, ge=15, le=120, description="Appointment duration in minutes")
    max_patients_per_day: Optional[int] = Field(20, ge=1, le=100, description="Maximum patients per day")
    telemedicine_enabled: Optional[bool] = Field(False, description="Telemedicine availability")
    room_number: Optional[str] = Field(None, max_length=20, description="Room number")
    floor_number: Optional[str] = Field(None, max_length=10, description="Floor number")

class DoctorCreate(DoctorBase):
    pass

class DoctorUpdate(BaseModel):
    medical_license_number: Optional[str] = Field(None, min_length=5, max_length=50)
    specialization: Optional[str] = Field(None, min_length=2, max_length=100)
    department: Optional[str] = Field(None, max_length=100)
    years_of_experience: Optional[int] = Field(None, ge=0, le=70)
    education: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    consultation_fee: Optional[float] = Field(None, ge=0)
    available_days: Optional[List[str]] = None
    available_time_start: Optional[time] = None
    available_time_end: Optional[time] = None
    appointment_duration: Optional[int] = Field(None, ge=15, le=120)
    max_patients_per_day: Optional[int] = Field(None, ge=1, le=100)
    telemedicine_enabled: Optional[bool] = None
    room_number: Optional[str] = Field(None, max_length=20)
    floor_number: Optional[str] = Field(None, max_length=10)

class DoctorResponse(DoctorBase):
    id: str
    created_at: datetime
    updated_at: datetime
    
    # Additional fields from joins
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    user_phone: Optional[str] = None
    user_first_name: Optional[str] = None
    user_last_name: Optional[str] = None

    class Config:
        from_attributes = True

class DoctorListResponse(BaseModel):
    data: List[DoctorResponse]
    total: int
    skip: int
    limit: int

class DoctorProfile(BaseModel):
    id: str
    user_id: str
    medical_license_number: str
    specialization: str
    department: Optional[str] = None
    years_of_experience: Optional[int] = None
    education: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    consultation_fee: Optional[float] = None
    available_days: Optional[List[str]] = None
    available_time_start: Optional[time] = None
    available_time_end: Optional[time] = None
    appointment_duration: Optional[int] = None
    max_patients_per_day: Optional[int] = None
    telemedicine_enabled: Optional[bool] = None
    room_number: Optional[str] = None
    floor_number: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    # User information
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    profile_image_url: Optional[str] = None

class DoctorAvailability(BaseModel):
    doctor_id: str
    doctor_name: str
    available_days: List[str]
    available_time_start: time
    available_time_end: time
    appointment_duration: int
    max_patients_per_day: int
    telemedicine_enabled: bool

class DoctorStatistics(BaseModel):
    total_doctors: int
    active_doctors: int
    doctors_by_specialization: dict
    doctors_by_department: dict
    average_experience_years: float
