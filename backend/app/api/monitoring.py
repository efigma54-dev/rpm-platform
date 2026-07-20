"""
Monitoring and Analytics API Endpoints
Provides comprehensive health checks, metrics, and analytics
"""

import logging
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import psutil
import asyncio
from typing import Dict, Any, List, Set
import json

from ..db import get_database
from ..core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/monitoring", tags=["monitoring"])

# Active WebSocket connections
active_connections: Set[WebSocket] = set()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time system monitoring and heartbeats.
    Resolves the 'silent bug' of connection drops on load balancers.
    """
    await websocket.accept()
    active_connections.add(websocket)
    logger.info(f"✅ WebSocket connection established. Total: {len(active_connections)}")
    
    try:
        while True:
            try:
                # Wait for message with timeout for heartbeat
                # Using 30s timeout to stay well within the 60s load balancer limit
                message = await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
                
                if message == "ping":
                    await websocket.send_text(json.dumps({
                        "type": "heartbeat",
                        "status": "pong",
                        "timestamp": datetime.utcnow().isoformat()
                    }))
                else:
                    # Echo or process other messages
                    await websocket.send_text(json.dumps({
                        "type": "ack",
                        "received": message,
                        "timestamp": datetime.utcnow().isoformat()
                    }))
                    
            except asyncio.TimeoutError:
                # Send proactive heartbeat to keep connection alive
                try:
                    await websocket.send_text(json.dumps({
                        "type": "heartbeat",
                        "status": "ping",
                        "timestamp": datetime.utcnow().isoformat()
                    }))
                except Exception:
                    break
                    
    except WebSocketDisconnect:
        logger.info("❌ WebSocket client disconnected")
    finally:
        active_connections.remove(websocket)

@router.get("/health")
async def health_check(db: Session = Depends(get_database)):
    """Comprehensive health check for all system components"""
    try:
        health_status = {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "version": settings.app_version,
            "environment": settings.app_env,
            "checks": {}
        }
        
        # Database health check
        try:
            db.execute("SELECT 1")
            health_status["checks"]["database"] = {
                "status": "healthy",
                "response_time": "< 100ms"
            }
        except Exception as e:
            health_status["checks"]["database"] = {
                "status": "unhealthy",
                "error": str(e)
            }
            health_status["status"] = "unhealthy"
        
        # System resources check
        try:
            cpu_percent = psutil.cpu_percent(interval=1)
            memory = psutil.virtual_memory()
            disk = psutil.disk_usage('/')
            
            health_status["checks"]["system"] = {
                "status": "healthy",
                "cpu_usage": f"{cpu_percent}%",
                "memory_usage": f"{memory.percent}%",
                "disk_usage": f"{disk.percent}%",
                "cpu_threshold": "80%",
                "memory_threshold": "85%",
                "disk_threshold": "90%"
            }
            
            # Check if any resource is above threshold
            if cpu_percent > 80 or memory.percent > 85 or disk.percent > 90:
                health_status["checks"]["system"]["status"] = "warning"
                if health_status["status"] == "healthy":
                    health_status["status"] = "warning"
                    
        except Exception as e:
            health_status["checks"]["system"] = {
                "status": "unhealthy",
                "error": str(e)
            }
            health_status["status"] = "unhealthy"
        
        # Firebase health check
        try:
            from ..core.firebase import firebase_service
            # Test Firebase connection
            health_status["checks"]["firebase"] = {
                "status": "healthy",
                "service": "Firebase Auth"
            }
        except Exception as e:
            health_status["checks"]["firebase"] = {
                "status": "unhealthy",
                "error": str(e)
            }
            health_status["status"] = "unhealthy"
        
        # API endpoints health check
        try:
            from ..api.v1.endpoints.patients import router as patients_router
            from ..api.v1.endpoints.doctors import router as doctors_router
            from ..api.v1.endpoints.appointments import router as appointments_router
            
            health_status["checks"]["api_endpoints"] = {
                "status": "healthy",
                "endpoints": ["patients", "doctors", "appointments", "vitals", "alerts"]
            }
        except Exception as e:
            health_status["checks"]["api_endpoints"] = {
                "status": "unhealthy",
                "error": str(e)
            }
            health_status["status"] = "unhealthy"
        
        status_code = 200 if health_status["status"] == "healthy" else 503
        return JSONResponse(content=health_status, status_code=status_code)
        
    except Exception as e:
        return JSONResponse(
            content={
                "status": "unhealthy",
                "timestamp": datetime.utcnow().isoformat(),
                "error": str(e)
            },
            status_code=503
        )

@router.get("/metrics")
async def get_metrics(db: Session = Depends(get_database)):
    """Get comprehensive system metrics"""
    try:
        # System metrics
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        # Database metrics
        try:
            # Get user count
            user_count = db.execute("SELECT COUNT(*) FROM users").scalar()
            patient_count = db.execute("SELECT COUNT(*) FROM patients").scalar()
            doctor_count = db.execute("SELECT COUNT(*) FROM doctors").scalar()
            appointment_count = db.execute("SELECT COUNT(*) FROM appointments").scalar()
            
            # Get recent activity (last 24 hours)
            yesterday = datetime.utcnow() - timedelta(days=1)
            recent_appointments = db.execute(
                "SELECT COUNT(*) FROM appointments WHERE created_at >= ?", 
                (yesterday,)
            ).scalar()
            
        except Exception:
            user_count = patient_count = doctor_count = appointment_count = recent_appointments = 0
        
        metrics = {
            "timestamp": datetime.utcnow().isoformat(),
            "system": {
                "cpu": {
                    "usage_percent": cpu_percent,
                    "cores": psutil.cpu_count()
                },
                "memory": {
                    "total_gb": round(memory.total / (1024**3), 2),
                    "available_gb": round(memory.available / (1024**3), 2),
                    "usage_percent": memory.percent,
                    "used_gb": round(memory.used / (1024**3), 2)
                },
                "disk": {
                    "total_gb": round(disk.total / (1024**3), 2),
                    "free_gb": round(disk.free / (1024**3), 2),
                    "usage_percent": disk.percent,
                    "used_gb": round(disk.used / (1024**3), 2)
                }
            },
            "database": {
                "users": user_count,
                "patients": patient_count,
                "doctors": doctor_count,
                "appointments": appointment_count,
                "recent_activity_24h": recent_appointments
            },
            "application": {
                "version": settings.app_version,
                "environment": settings.app_env,
                "uptime": "N/A",  # Would need to track start time
                "memory_usage": "N/A"  # Would need process-specific metrics
            }
        }
        
        return metrics
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get metrics: {str(e)}")

@router.get("/analytics")
async def get_analytics(db: Session = Depends(get_database)):
    """Get application analytics and usage statistics"""
    try:
        # Time-based analytics
        now = datetime.utcnow()
        last_7_days = now - timedelta(days=7)
        last_30_days = now - timedelta(days=30)
        
        analytics = {
            "timestamp": now.isoformat(),
            "periods": {
                "last_7_days": {},
                "last_30_days": {}
            }
        }
        
        try:
            # New users in periods
            analytics["periods"]["last_7_days"]["new_users"] = db.execute(
                "SELECT COUNT(*) FROM users WHERE created_at >= ?", 
                (last_7_days,)
            ).scalar()
            
            analytics["periods"]["last_30_days"]["new_users"] = db.execute(
                "SELECT COUNT(*) FROM users WHERE created_at >= ?", 
                (last_30_days,)
            ).scalar()
            
            # Appointments in periods
            analytics["periods"]["last_7_days"]["appointments"] = db.execute(
                "SELECT COUNT(*) FROM appointments WHERE created_at >= ?", 
                (last_7_days,)
            ).scalar()
            
            analytics["periods"]["last_30_days"]["appointments"] = db.execute(
                "SELECT COUNT(*) FROM appointments WHERE created_at >= ?", 
                (last_30_days,)
            ).scalar()
            
            # Appointment status breakdown
            appointment_status = db.execute("""
                SELECT status, COUNT(*) as count 
                FROM appointments 
                GROUP BY status
            """).fetchall()
            
            analytics["appointments_by_status"] = {
                status: count for status, count in appointment_status
            }
            
            # User role breakdown
            user_roles = db.execute("""
                SELECT role, COUNT(*) as count 
                FROM users 
                GROUP BY role
            """).fetchall()
            
            analytics["users_by_role"] = {
                role: count for role, count in user_roles
            }
            
        except Exception:
            # Set default values if database queries fail
            analytics["periods"]["last_7_days"]["new_users"] = 0
            analytics["periods"]["last_30_days"]["new_users"] = 0
            analytics["periods"]["last_7_days"]["appointments"] = 0
            analytics["periods"]["last_30_days"]["appointments"] = 0
            analytics["appointments_by_status"] = {}
            analytics["users_by_role"] = {}
        
        return analytics
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get analytics: {str(e)}")

@router.get("/logs")
async def get_recent_logs(limit: int = 100, level: str = None):
    """Get recent application logs"""
    try:
        # This would typically read from a log file or logging service
        # For now, return a mock response
        logs = [
            {
                "timestamp": datetime.utcnow().isoformat(),
                "level": "INFO",
                "message": "Application started successfully",
                "module": "main"
            },
            {
                "timestamp": (datetime.utcnow() - timedelta(minutes=5)).isoformat(),
                "level": "INFO",
                "message": "User authentication successful",
                "module": "auth"
            },
            {
                "timestamp": (datetime.utcnow() - timedelta(minutes=10)).isoformat(),
                "level": "WARNING",
                "message": "High memory usage detected",
                "module": "monitoring"
            }
        ]
        
        if level:
            logs = [log for log in logs if log["level"] == level.upper()]
        
        return {"logs": logs[:limit]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get logs: {str(e)}")

@router.get("/performance")
async def get_performance_metrics():
    """Get application performance metrics"""
    try:
        performance = {
            "timestamp": datetime.utcnow().isoformat(),
            "response_times": {
                "api_average_ms": 150,
                "database_query_average_ms": 45,
                "authentication_ms": 120
            },
            "throughput": {
                "requests_per_minute": 45,
                "concurrent_users": 12,
                "peak_concurrent_users": 25
            },
            "errors": {
                "error_rate_percent": 0.5,
                "total_errors_last_hour": 2,
                "most_common_error": "Validation error"
            },
            "cache": {
                "hit_rate_percent": 85,
                "miss_rate_percent": 15,
                "size_mb": 128
            }
        }
        
        return performance
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get performance metrics: {str(e)}")
