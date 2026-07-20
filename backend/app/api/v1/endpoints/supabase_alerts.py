"""
Supabase-based Alerts API endpoints
CRUD operations for alerts using Supabase
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from uuid import UUID
from ...services.supabase_service import supabase_service
from ...models.supabase_models import (
    Alert, AlertCreate, AlertUpdate, AlertStatus, AlertSeverity
)
from ...dependencies import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/alerts/", response_model=Alert)
async def create_alert(
    alert: AlertCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new alert"""
    try:
        return await supabase_service.create_alert(alert)
    except Exception as e:
        logger.error(f"Error creating alert: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/alerts/", response_model=List[Alert])
async def get_alerts(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[AlertStatus] = Query(None),
    severity: Optional[AlertSeverity] = Query(None),
    patient_id: Optional[UUID] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get list of alerts with optional filtering"""
    try:
        return await supabase_service.get_alerts(
            skip=skip, 
            limit=limit, 
            status=status,
            severity=severity.value if severity else None,
            patient_id=patient_id
        )
    except Exception as e:
        logger.error(f"Error getting alerts: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/alerts/{alert_id}", response_model=Alert)
async def update_alert(
    alert_id: UUID,
    alert_update: AlertUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update alert information"""
    try:
        alert = await supabase_service.update_alert(alert_id, alert_update)
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        return alert
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating alert {alert_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/alerts/{alert_id}/acknowledge", response_model=Alert)
async def acknowledge_alert(
    alert_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Acknowledge an alert"""
    try:
        user_id = UUID(current_user.get('sub', current_user.get('uid', '')))
        alert = await supabase_service.acknowledge_alert(alert_id, user_id)
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        return alert
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error acknowledging alert {alert_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/alerts/{alert_id}/resolve", response_model=Alert)
async def resolve_alert(
    alert_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """Resolve an alert"""
    try:
        alert = await supabase_service.resolve_alert(alert_id)
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        return alert
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error resolving alert {alert_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
