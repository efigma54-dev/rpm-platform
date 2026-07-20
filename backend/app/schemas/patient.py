"""
Pydantic schemas for Patient operations
"""

from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import Optional, List
from datetime import datetime, date
from enum import Enum

class PatientStatus(str, Enum):
    STABLE = "stable"
    WARNING = "warning"
    CRITICAL = "critical"
    INACTIVE = "inactive"

class PatientBase(BaseModel):
    user_id: str = Field(..., description="User ID associated with patient")
    medical_record_number: str = Field(..., min_length=3, max_length=50, description="Medical record number")
    blood_type: Optional[str] = Field(None, pattern=r'^(A|B|AB|O)[+-]$', description="Blood type (A+, A-, B+, B-, AB+, AB-, O+, O-)")
    allergies: Optional[List[str]] = Field(default_factory=list, description="List of allergies")
    chronic_conditions: Optional[List[str]] = Field(default_factory=list, description="List of chronic conditions")
    emergency_contact_name: Optional[str] = Field(None, max_length=100, description="Emergency contact name")
    emergency_contact_phone: Optional[str] = Field(None, max_length=20, description="Emergency contact phone")
    emergency_contact_relation: Optional[str] = Field(None, max_length=50, description="Emergency contact relation")
    insurance_provider: Optional[str] = Field(None, max_length=100, description="Insurance provider")
    insurance_policy_number: Optional[str] = Field(None, max_length=50, description="Insurance policy number")
    preferred_language: Optional[str] = Field("english", max_length=50, description="Preferred language")
    address: Optional[str] = Field(None, max_length=500, description="Address")
    city: Optional[str] = Field(None, max_length=100, description="City")
    state: Optional[str] = Field(None, max_length=100, description="State")
    postal_code: Optional[str] = Field(None, max_length=20, description="Postal code")
    country: Optional[str] = Field("USA", max_length=100, description="Country")

class PatientCreate(PatientBase):
    pass

class PatientUpdate(BaseModel):
    medical_record_number: Optional[str] = Field(None, min_length=3, max_length=50)
    blood_type: Optional[str] = Field(None, pattern=r'^(A|B|AB|O)[+-]$')
    allergies: Optional[List[str]] = None
    chronic_conditions: Optional[List[str]] = None
    emergency_contact_name: Optional[str] = Field(None, max_length=100)
    emergency_contact_phone: Optional[str] = Field(None, max_length=20)
    emergency_contact_relation: Optional[str] = Field(None, max_length=50)
    insurance_provider: Optional[str] = Field(None, max_length=100)
    insurance_policy_number: Optional[str] = Field(None, max_length=50)
    preferred_language: Optional[str] = Field(None, max_length=50)
    address: Optional[str] = Field(None, max_length=500)
    city: Optional[str] = Field(None, max_length=100)
    state: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    country: Optional[str] = Field(None, max_length=100)

class PatientResponse(PatientBase):
    id: str
    created_at: datetime
    updated_at: datetime
    
    # Additional fields from joins
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    user_phone: Optional[str] = None
    user_first_name: Optional[str] = None
    user_last_name: Optional[str] = None
    user_date_of_birth: Optional[date] = None
    user_gender: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class PatientListResponse(BaseModel):
    data: list
    total: int
    skip: int
    limit: int
