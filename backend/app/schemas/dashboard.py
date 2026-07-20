"""
Pydantic schemas for Dashboard operations
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DashboardStats(BaseModel):
    total_patients: int
    active_alerts: int
    critical_patients: int
    warning_patients: int
    stable_patients: int
    recent_vitals_count: int
    today_alerts_count: int

class PatientStatusBreakdown(BaseModel):
    stable: int
    warning: int
    critical: int
    inactive: int

class AlertSeverityBreakdown(BaseModel):
    critical: int
    warning: int
    info: int

class DashboardResponse(BaseModel):
    stats: DashboardStats
    patient_status_breakdown: PatientStatusBreakdown
    alert_severity_breakdown: AlertSeverityBreakdown
    last_updated: datetime
