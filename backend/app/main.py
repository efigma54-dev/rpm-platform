"""
Hospital Management System Main Application
Complete FastAPI application with all modules integrated
"""

import logging
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.openapi.utils import get_openapi
from contextlib import asynccontextmanager
import time
import os
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from starlette.middleware.base import BaseHTTPMiddleware
from datetime import datetime

from .core.config import settings
from .core.security_validation import SecurityHeaders
from .api.v1 import router as api_v1_router
from fastapi import APIRouter
from .api.firebase_complete import router as firebase_router
from .api.firebase_phone_auth import router as firebase_phone_router
from .api.monitoring import router as monitoring_router
from .api.errors import router as errors_router
from .api.protected_test import router as protected_router
from .db import get_database
from .core.firebase import firebase_service
from .core.firebase_config import firebase_config_manager
from .core.security import (
    SECURITY_HEADERS, 
    get_cors_config, 
    log_security_event,
    get_client_ip,
    add_security_headers,
    is_ip_blocked
)

# Monitoring imports
from app.health import router as health_router
from app.metrics import metrics_collector
from app.middleware import MonitoringMiddleware, SecurityMiddleware
from app.auth_middleware import FirebaseAuthMiddleware
import logging
import atexit
import psutil

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper()),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Rate limiting
limiter = Limiter(key_func=get_remote_address)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager"""
    logger.info("🚀 Starting MediPulse Remote Patient Monitoring API")
    logger.info(f"📝 Environment: {settings.app_env}")
    logger.info(f"🔧 Debug mode: {settings.debug}")
    
    # Initialize Firebase service
    try:
        if firebase_service.app:
            logger.info("✅ Firebase service initialized successfully")
        elif firebase_config_manager.is_configured:
            logger.info("⚠️ Firebase configured but initialization failed - using mock mode")
        else:
            logger.info("🔧 Firebase not configured - using development mock mode")
    except Exception as e:
        logger.warning(f"⚠️ Firebase initialization warning: {str(e)}")
    
    # Initialize database
    try:
        database = get_database()
        logger.info("✅ Database connection established")
    except Exception as e:
        logger.error(f"❌ Database connection failed: {str(e)}")
        raise
    
    yield
    
    logger.info("🛑 Shutting down MediPulse API")

# Create FastAPI application
app = FastAPI(
    title="MediPulse Remote Patient Monitoring API",
    version=settings.app_version,
    description="AI-powered Remote Patient Monitoring Platform with Firebase authentication",
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None,
    lifespan=lifespan
)

# Add security middleware in correct order for production
# Order: TrustedHost -> CORS -> HTTPS -> RateLimit -> Auth -> Monitoring
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware

# 1. Trusted Host middleware (first line of defense)
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"]  # Later replace with specific domains like ["rpm-platform.com", "www.rpm-platform.com"]
)

# 2. CORS middleware (already configured below)
# 3. HTTPS enforcement (enable only in production)
# app.add_middleware(HTTPSRedirectMiddleware)

# 4. Rate limiting middleware (already configured)
# 5. Authentication middleware (enforce Firebase token verification)
# app.add_middleware(FirebaseAuthMiddleware)  # Temporarily disabled for development

# Setup monitoring (last)
app.add_middleware(MonitoringMiddleware)
# app.add_middleware(SecurityMiddleware)  # Temporarily disabled for development

# Include health check router
app.include_router(health_router)

# Setup metrics collection
# @app.on_event("startup")
# async def startup_event():
#     logger.info("RPM Platform starting up...")
#     
#     # Record startup metrics
#     metrics_collector.record_metric("application_startups", 1.0, {
#         "timestamp": datetime.utcnow().isoformat(),
#         "version": "1.0.0"
#     })
#     
#     # Start background metrics collection
#     import asyncio
#     asyncio.create_task(collect_background_metrics())

# @app.on_event("shutdown")
# async def shutdown_event():
#     logger.info("RPM Platform shutting down...")
#     
#     # Export final metrics
#     metrics_file = "logs/final_metrics.json"
#     metrics_collector.export_metrics(metrics_file)
#     
#     # Record shutdown
#     metrics_collector.record_metric("application_shutdowns", 1.0, {
#         "timestamp": datetime.utcnow().isoformat()
#     })

async def collect_background_metrics():
    """Collect system metrics in the background"""
    import asyncio
    
    while True:
        try:
            metrics_collector.record_system_metrics()
            await asyncio.sleep(60)  # Collect every minute
        except Exception as e:
            logger.error(f"Error collecting background metrics: {e}")
            await asyncio.sleep(60)

# Export metrics on exit
def export_metrics_on_exit():
    try:
        metrics_collector.export_metrics("logs/metrics_on_exit.json")
    except Exception as e:
        logger.error(f"Error exporting metrics on exit: {e}")

atexit.register(export_metrics_on_exit)


# Rate limit exception handler
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """
    Middleware to add security headers to all responses
    """
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        return add_security_headers(response)


class SecurityAuditMiddleware(BaseHTTPMiddleware):
    """
    Middleware for security auditing and monitoring
    """
    
    async def dispatch(self, request: Request, call_next):
        start_time = datetime.utcnow()
        client_ip = get_client_ip(request)
        user_agent = request.headers.get("user-agent", "")
        
        # Only check for bots in production
        if settings.app_env == "production" and ("bot" in user_agent.lower() or "scanner" in user_agent.lower()):
            log_security_event("blocked_ip_access", {
                "ip": client_ip,
                "user_agent": user_agent,
                "path": request.url.path
            })
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
        
        # Check if IP is blocked
        if is_ip_blocked(client_ip):
            log_security_event("blocked_ip_access", {
                "ip": client_ip,
                "user_agent": user_agent,
                "path": request.url.path
            })
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
        
        # Process request
        response = await call_next(request)
        
        # Log request for audit
        process_time = (datetime.utcnow() - start_time).total_seconds()
        logger.info(f"Request: {request.method} {request.url.path} - {client_ip} - {response.status_code} - {process_time:.3f}s")
        
        return response


# Apply security middleware
# app.add_middleware(SecurityAuditMiddleware)
app.add_middleware(SecurityHeadersMiddleware)

# Trusted hosts middleware for production
if settings.app_env == "production":
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=["rpm-platform.com", "www.rpm-platform.com", "*.rpm-platform.com"]
    )

# CORS with secure configuration
cors_config = get_cors_config()
app.add_middleware(
    CORSMiddleware,
    **cors_config
)

# Health check endpoints
@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint"""
    # Check Firebase status
    firebase_status = "connected" if firebase_service.is_initialized else "mock_mode"
    if firebase_config_manager.is_configured and not firebase_service.is_initialized:
        firebase_status = "configured_error"
    
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "version": settings.app_version,
        "environment": settings.app_env,
        "database": "connected",
        "services": {
            "authentication": firebase_status,
            "database": "sqlite",
            "realtime": "websocket",
            "firebase_configured": firebase_config_manager.is_configured
        },
        "auth_providers": {
            "email": True,
            "google": firebase_config_manager.get_google_oauth_config().get("enabled", False),
            "phone": firebase_config_manager.get_phone_auth_config().get("enabled", False)
        }
    }

@app.get("/", tags=["Root"])
async def root():
    """Root endpoint"""
    return {
        "message": "MediPulse Remote Patient Monitoring API",
        "version": settings.app_version,
        "docs": "/docs" if settings.debug else "Documentation not available in production",
        "health": "/health",
        "api_base": "/api/v1",
        "firebase_auth": "/api/firebase/complete",
        "phone_auth": "/api/firebase/phone"
    }

# Routes
app.include_router(api_v1_router, prefix="/api/v1")
app.include_router(firebase_router)
app.include_router(firebase_phone_router)
app.include_router(monitoring_router, prefix="/api")
app.include_router(errors_router, prefix="/api")
app.include_router(protected_router)

# Global exception handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTP exceptions"""
    logger.warning(f"HTTP Exception: {exc.status_code} - {exc.detail}")
    
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": True,
            "message": exc.detail,
            "status_code": exc.status_code,
            "path": str(request.url)
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions"""
    logger.error(f"Unhandled Exception: {str(exc)}")
    
    return JSONResponse(
        status_code=500,
        content={
            "error": True,
            "message": "Internal server error",
            "status_code": 500,
            "path": str(request.url)
        }
    )

# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all requests"""
    start_time = time.time()
    
    response = await call_next(request)
    
    process_time = time.time() - start_time
    
    logger.info(
        f"{request.method} {request.url} - "
        f"Status: {response.status_code} - "
        f"Time: {process_time:.4f}s - "
        f"IP: {request.client.host}"
    )
    
    return response

# Startup event
# @app.on_event("startup")
# async def startup_event():
#     """
#     Application startup event
#     """
#     logger.info(f"RPM Platform API starting up in {settings.app_env} mode")
#     logger.info(f"Security middleware enabled")
#     logger.info(f"Rate limiting enabled")
#     logger.info(f"CORS configured for: {settings.allowed_origins}")

# Shutdown event
# @app.on_event("shutdown")
# async def shutdown_event():
#     """
#     Application shutdown event
#     """
#     logger.info("RPM Platform API shutting down")

if __name__ == "__main__":
    import uvicorn
    
    logger.info("🚀 Starting Hospital Management System")
    logger.info(f"📝 Environment: {settings.app_env}")
    logger.info(f"🔧 Debug: {settings.debug}")
    logger.info(f"🌐 Server: http://localhost:8000")
    logger.info(f"📚 Docs: http://localhost:8000/docs")
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.debug,
        log_level=settings.log_level.lower(),
        access_log=True
    )
