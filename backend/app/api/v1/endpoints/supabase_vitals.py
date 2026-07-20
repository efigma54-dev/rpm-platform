"""
Supabase-based Vitals API endpoints
CRUD operations for vitals using Supabase
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from uuid import UUID
from ...services.supabase_service import supabase_service
from ...models.supabase_models import Vitals, VitalsCreate, VitalsUpdate
from ...dependencies import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/vitals/", response_model=Vitals)
async def create_vitals(
    vitals: VitalsCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create new vitals record"""
    try:
        return await supabase_service.create_vitals(vitals)
    except Exception as e:
        logger.error(f"Error creating vitals: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/vitals/patient/{patient_id}", response_model=List[Vitals])
async def get_patient_vitals(
    patient_id: UUID,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: dict = Depends(get_current_user)
):
    """Get vitals for a specific patient"""
    try:
        return await supabase_service.get_vitals(patient_id, skip=skip, limit=limit)
    except Exception as e:
        logger.error(f"Error getting vitals for patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/vitals/patient/{patient_id}/latest", response_model=Vitals)
async def get_patient_latest_vitals(
    patient_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Get latest vitals for a specific patient"""
    try:
        vitals = await supabase_service.get_latest_vitals(patient_id)
        if not vitals:
            raise HTTPException(status_code=404, detail="No vitals found for patient")
        return vitals
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting latest vitals for patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
