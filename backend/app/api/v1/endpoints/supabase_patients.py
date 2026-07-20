"""
Supabase-based Patient API endpoints
CRUD operations for patients using Supabase
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from uuid import UUID
from app.services.supabase_service import supabase_service
from ...models.supabase_models import (
    Patient, PatientCreate, PatientUpdate, 
    PatientWithRelations, PatientStatus
)
from ...dependencies import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/patients/", response_model=Patient)
async def create_patient(
    patient: PatientCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new patient"""
    try:
        return await supabase_service.create_patient(patient)
    except Exception as e:
        logger.error(f"Error creating patient: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/patients/{patient_id}", response_model=Patient)
async def get_patient(
    patient_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Get patient by ID"""
    try:
        patient = await supabase_service.get_patient(patient_id)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        return patient
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/patients/", response_model=List[Patient])
async def get_patients(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[PatientStatus] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get list of patients with optional filtering"""
    try:
        return await supabase_service.get_patients(skip=skip, limit=limit, status=status)
    except Exception as e:
        logger.error(f"Error getting patients: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/patients/{patient_id}", response_model=Patient)
async def update_patient(
    patient_id: UUID,
    patient_update: PatientUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update patient information"""
    try:
        patient = await supabase_service.update_patient(patient_id, patient_update)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        return patient
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/patients/{patient_id}")
async def delete_patient(
    patient_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Delete patient by ID"""
    try:
        success = await supabase_service.delete_patient(patient_id)
        if not success:
            raise HTTPException(status_code=404, detail="Patient not found")
        return {"message": "Patient deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/patients/{patient_id}/vitals", response_model=List[dict])
async def get_patient_vitals(
    patient_id: UUID,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: dict = Depends(get_current_user)
):
    """Get vitals for a specific patient"""
    try:
        vitals = await supabase_service.get_vitals(patient_id, skip=skip, limit=limit)
        return [vital.dict() for vital in vitals]
    except Exception as e:
        logger.error(f"Error getting vitals for patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/patients/{patient_id}/latest-vitals", response_model=dict)
async def get_patient_latest_vitals(
    patient_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Get latest vitals for a specific patient"""
    try:
        vitals = await supabase_service.get_latest_vitals(patient_id)
        if not vitals:
            raise HTTPException(status_code=404, detail="No vitals found for patient")
        return vitals.dict()
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting latest vitals for patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/patients/{patient_id}/alerts", response_model=List[dict])
async def get_patient_alerts(
    patient_id: UUID,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: dict = Depends(get_current_user)
):
    """Get alerts for a specific patient"""
    try:
        alerts = await supabase_service.get_alerts(skip=skip, limit=limit, patient_id=patient_id)
        return [alert.dict() for alert in alerts]
    except Exception as e:
        logger.error(f"Error getting alerts for patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
