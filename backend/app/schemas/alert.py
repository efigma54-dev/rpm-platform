"""
Pydantic schemas for Alert operations
"""

from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import datetime
from enum import Enum

class AlertSeverity(str, Enum):
    CRITICAL = "critical"
    WARNING = "warning"
    INFO = "info"

class AlertStatus(str, Enum):
    ACTIVE = "active"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"

class AlertBase(BaseModel):
    patient_id: str
    severity: AlertSeverity
    title: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1, max_length=1000)
    vital_type: Optional[str] = Field(None, max_length=50)
    vital_value: Optional[float] = None
    threshold_breached: Optional[float] = None

class AlertCreate(AlertBase):
    status: AlertStatus = AlertStatus.ACTIVE
    created_at: Optional[datetime] = None

    @validator('created_at', pre=True, always=True)
    def set_created_at(cls, v):
        return v or datetime.utcnow()

class AlertUpdate(BaseModel):
    severity: Optional[AlertSeverity] = None
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    message: Optional[str] = Field(None, min_length=1, max_length=1000)
    vital_type: Optional[str] = Field(None, max_length=50)
    vital_value: Optional[float] = None
    threshold_breached: Optional[float] = None
    status: Optional[AlertStatus] = None
    acknowledged_by: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

class AlertResponse(AlertBase):
    id: str
    status: AlertStatus
    acknowledged_by: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

class AlertAcknowledgeRequest(BaseModel):
    acknowledged_by: str

class AlertResolveRequest(BaseModel):
    resolved_by: str

class AlertsListResponse(BaseModel):
    data: list
    total: int
    skip: int
    limit: int
