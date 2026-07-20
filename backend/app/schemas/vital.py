"""
Pydantic schemas for Vital readings operations
"""

from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import datetime

class VitalBase(BaseModel):
    patient_id: str
    heart_rate: int = Field(..., ge=0, le=300, description="Heart rate in bpm")
    spo2: float = Field(..., ge=0, le=100, description="Blood oxygen saturation in %")
    systolic_bp: int = Field(..., ge=0, le=300, description="Systolic blood pressure in mmHg")
    diastolic_bp: int = Field(..., ge=0, le=200, description="Diastolic blood pressure in mmHg")
    temperature: float = Field(..., ge=20, le=50, description="Temperature in Celsius")
    respiratory_rate: int = Field(..., ge=0, le=100, description="Respiratory rate per minute")

class VitalCreate(VitalBase):
    timestamp: Optional[datetime] = None

    @validator('timestamp', pre=True, always=True)
    def set_timestamp(cls, v):
        return v or datetime.utcnow()

class VitalResponse(VitalBase):
    id: str
    timestamp: datetime
    created_at: datetime

    class Config:
        from_attributes = True

class VitalHistoryResponse(BaseModel):
    data: list
    patient_id: str
    vital_type: str
    hours: int
    count: int

class VitalsListResponse(BaseModel):
    data: list
    patient_id: str
    hours: int
    count: int
