"""
Supabase-based Dashboard API endpoints
Dashboard statistics and analytics using Supabase
"""

from fastapi import APIRouter, Depends, HTTPException
from ...services.supabase_service import supabase_service
from ...models.supabase_models import DashboardStats
from ...dependencies import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: dict = Depends(get_current_user)
):
    """Get dashboard statistics"""
    try:
        return await supabase_service.get_dashboard_stats()
    except Exception as e:
        logger.error(f"Error getting dashboard stats: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
