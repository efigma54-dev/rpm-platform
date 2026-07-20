"""
Pydantic schemas for Nurse operations
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum

class NurseStatus(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    ON_LEAVE = "on_leave"
    BUSY = "busy"

class NurseDepartment(str, Enum):
    EMERGENCY = "emergency"
    ICU = "icu"
    GENERAL = "general"
    PEDIATRIC = "pediatric"
    SURGERY = "surgery"
    CARDIOLOGY = "cardiology"
    NEUROLOGY = "neurology"

class NurseBase(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., pattern=r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    phone: str = Field(..., min_length=10, max_length=20)
    department: NurseDepartment
    license_number: str = Field(..., min_length=5, max_length=50)
    years_of_experience: int = Field(..., ge=0, le=50)
    specialization: Optional[str] = Field(None, max_length=200)
    shift: str = Field(..., pattern=r'^(day|night|rotating)$')
    status: NurseStatus = NurseStatus.ACTIVE
    avatar_url: Optional[str] = Field(None, max_length=500)

class NurseCreate(NurseBase):
    pass

class NurseUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[str] = Field(None, pattern=r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    phone: Optional[str] = Field(None, min_length=10, max_length=20)
    department: Optional[NurseDepartment] = None
    license_number: Optional[str] = Field(None, min_length=5, max_length=50)
    years_of_experience: Optional[int] = Field(None, ge=0, le=50)
    specialization: Optional[str] = Field(None, max_length=200)
    shift: Optional[str] = Field(None, pattern=r'^(day|night|rotating)$')
    status: Optional[NurseStatus] = None
    avatar_url: Optional[str] = Field(None, max_length=500)

class NurseResponse(NurseBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class NurseListResponse(BaseModel):
    data: List[NurseResponse]
    total: int
    skip: int
    limit: int

class NurseAssignment(BaseModel):
    nurse_id: str
    patient_id: str
    department: NurseDepartment
    shift: str
    assigned_date: datetime
    notes: Optional[str] = None

class NurseAssignmentResponse(NurseAssignment):
    id: str
    nurse_name: str
    patient_name: str
    created_at: datetime

class NurseStatistics(BaseModel):
    total_nurses: int
    active_nurses: int
    on_leave_nurses: int
    department_breakdown: dict
    shift_breakdown: dict
