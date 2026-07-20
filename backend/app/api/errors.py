"""
Error Tracking API Endpoints
Provides endpoints for error monitoring and alerting
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from typing import Dict, Any, Optional
from datetime import datetime

from ..services.error_tracking import error_tracker, ErrorSeverity, ErrorCategory, get_error_statistics, get_error_details
from ..db import get_database

router = APIRouter(prefix="/errors", tags=["error_tracking"])

@router.get("/statistics")
async def get_error_stats(hours: int = 24, db = Depends(get_database)):
    """Get error statistics for the specified time period"""
    try:
        stats = get_error_statistics(hours)
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get error statistics: {str(e)}")

@router.get("/details/{error_hash}")
async def get_error_detail(error_hash: str, db = Depends(get_database)):
    """Get detailed information about a specific error group"""
    try:
        details = get_error_details(error_hash)
        if not details:
            raise HTTPException(status_code=404, detail="Error group not found")
        return details
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get error details: {str(e)}")

@router.get("/recent")
async def get_recent_errors(limit: int = 50, severity: Optional[str] = None, db = Depends(get_database)):
    """Get recent errors with optional filtering"""
    try:
        recent_errors = error_tracker.errors[-limit:]
        
        # Filter by severity if specified
        if severity:
            try:
                severity_enum = ErrorSeverity(severity.lower())
                recent_errors = [e for e in recent_errors if e.severity == severity_enum]
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid severity: {severity}")
        
        return {
            "errors": [error.to_dict() for error in recent_errors],
            "total_count": len(recent_errors)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get recent errors: {str(e)}")

@router.get("/health")
async def get_error_health(db = Depends(get_database)):
    """Get error health status"""
    try:
        stats = get_error_statistics(1)  # Last hour
        
        # Determine health status
        critical_count = stats["by_severity"].get("critical", 0)
        high_count = stats["by_severity"].get("high", 0)
        medium_count = stats["by_severity"].get("medium", 0)
        total_count = stats["total_errors"]
        
        if critical_count > 0:
            health_status = "critical"
            status_code = 503
        elif high_count > 5:
            health_status = "unhealthy"
            status_code = 503
        elif medium_count > 20 or total_count > 50:
            health_status = "warning"
            status_code = 200
        else:
            health_status = "healthy"
            status_code = 200
        
        return {
            "status": health_status,
            "timestamp": datetime.utcnow().isoformat(),
            "last_hour_stats": stats,
            "thresholds": {
                "critical_errors": 0,
                "high_errors": 5,
                "medium_errors": 20,
                "total_errors": 50
            }
        }, status_code
        
    except Exception as e:
        return {
            "status": "unhealthy",
            "timestamp": datetime.utcnow().isoformat(),
            "error": str(e)
        }, 503

@router.post("/track")
async def track_manual_error(
    request: Request,
    severity: str,
    category: str,
    message: str,
    user_id: Optional[str] = None,
    additional_data: Optional[Dict[str, Any]] = None,
    db = Depends(get_database)
):
    """Manually track an error event"""
    try:
        # Validate severity
        try:
            severity_enum = ErrorSeverity(severity.lower())
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid severity: {severity}")
        
        # Validate category
        try:
            category_enum = ErrorCategory(category.lower())
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid category: {category}")
        
        # Get request context
        client_ip = request.client.host if request.client else None
        user_agent = request.headers.get("user-agent")
        
        error_hash = error_tracker.track_error(
            severity=severity_enum,
            category=category_enum,
            message=message,
            user_id=user_id,
            ip_address=client_ip,
            user_agent=user_agent,
            additional_data=additional_data
        )
        
        return {
            "message": "Error tracked successfully",
            "error_hash": error_hash,
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to track error: {str(e)}")

@router.delete("/cleanup")
async def cleanup_old_errors(days: int = 7, db = Depends(get_database)):
    """Clean up old errors"""
    try:
        if days < 1:
            raise HTTPException(status_code=400, detail="Days must be at least 1")
        
        error_tracker.clear_old_errors(days)
        
        return {
            "message": f"Errors older than {days} days cleaned up successfully",
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to cleanup errors: {str(e)}")

@router.get("/dashboard")
async def get_error_dashboard(db = Depends(get_database)):
    """Get comprehensive error dashboard data"""
    try:
        # Get statistics for different time periods
        stats_1h = get_error_statistics(1)
        stats_24h = get_error_statistics(24)
        stats_7d = get_error_statistics(168)  # 7 days
        
        # Get recent errors
        recent_errors = sorted(error_tracker.errors, key=lambda x: x.timestamp, reverse=True)[:10]
        
        # Get top error groups
        top_groups = stats_24h["top_error_groups"][:5]
        
        return {
            "timestamp": datetime.utcnow().isoformat(),
            "periods": {
                "last_hour": stats_1h,
                "last_24_hours": stats_24h,
                "last_7_days": stats_7d
            },
            "recent_errors": [error.to_dict() for error in recent_errors],
            "top_error_groups": top_groups,
            "health_status": (await get_error_health(db))[0]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get dashboard data: {str(e)}")
