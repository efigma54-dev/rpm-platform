"""
Supabase-based Appointments API endpoints
CRUD operations for appointments using Supabase
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from uuid import UUID
from ...services.supabase_service import supabase_service
from ...models.supabase_models import (
    Appointment, AppointmentCreate, AppointmentUpdate,
    AppointmentStatus
)
from ...dependencies import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/appointments/", response_model=Appointment)
async def create_appointment(
    appointment: AppointmentCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new appointment"""
    try:
        return await supabase_service.create_appointment(appointment)
    except Exception as e:
        logger.error(f"Error creating appointment: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/appointments/{appointment_id}", response_model=Appointment)
async def get_appointment(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Get appointment by ID"""
    try:
        appointment = await supabase_service.get_appointment(appointment_id)
        if not appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return appointment
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting appointment {appointment_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/appointments/", response_model=List[Appointment])
async def get_appointments(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[AppointmentStatus] = Query(None),
    doctor_id: Optional[UUID] = Query(None),
    patient_id: Optional[UUID] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get list of appointments with optional filtering"""
    try:
        return await supabase_service.get_appointments(
            skip=skip, 
            limit=limit, 
            status=status,
            doctor_id=doctor_id,
            patient_id=patient_id
        )
    except Exception as e:
        logger.error(f"Error getting appointments: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/appointments/today", response_model=List[Appointment])
async def get_today_appointments(
    current_user: dict = Depends(get_current_user)
):
    """Get today's appointments"""
    try:
        return await supabase_service.get_today_appointments()
    except Exception as e:
        logger.error(f"Error getting today's appointments: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/appointments/{appointment_id}", response_model=Appointment)
async def update_appointment(
    appointment_id: UUID,
    appointment_update: AppointmentUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update appointment information"""
    try:
        appointment = await supabase_service.update_appointment(appointment_id, appointment_update)
        if not appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return appointment
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating appointment {appointment_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/appointments/{appointment_id}")
async def delete_appointment(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Delete appointment by ID"""
    try:
        success = await supabase_service.delete_appointment(appointment_id)
        if not success:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return {"message": "Appointment deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting appointment {appointment_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
