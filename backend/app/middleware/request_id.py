"""
Request ID Middleware for RPM Platform
Adds unique request IDs for debugging and tracing
"""

import uuid
from fastapi import Request, Response
from fastapi.middleware.base import BaseHTTPMiddleware
from starlette.middleware.base import HTTPResponse
import logging
import time

logger = logging.getLogger(__name__)

class RequestIDMiddleware(BaseHTTPMiddleware):
    """Middleware to add unique request IDs to all requests"""
    
    async def dispatch(self, request: Request, call_next):
        # Generate unique request ID
        request_id = str(uuid.uuid4())
        
        # Add request ID to request state
        request.state.request_id = request_id
        
        # Add request ID to response headers
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        
        # Log request with ID
        start_time = time.time()
        
        # Get response
        response = await call_next(request)
        
        # Calculate duration
        duration = time.time() - start_time
        
        # Log request with ID and duration
        logger.info(
            "Request processed",
            extra={
                "request_id": request_id,
                "method": request.method,
                "url": str(request.url),
                "status_code": response.status_code,
                "duration_ms": round(duration * 1000, 2),
                "user_agent": request.headers.get("user-agent"),
                "remote_addr": request.client.host if request.client else None
            }
        )
        
        # Add request ID to response headers
        response.headers["X-Request-ID"] = request_id
        
        return response

# Helper function to get request ID in endpoints
def get_request_id(request: Request) -> str:
    """Get request ID from request state"""
    return getattr(request.state, "request_id", "unknown")

# Context manager for request logging
class RequestLogger:
    """Context manager for request-specific logging"""
    
    def __init__(self, request: Request, operation: str):
        self.request = request
        self.operation = operation
        self.request_id = get_request_id(request)
        self.start_time = time.time()
        
    def __enter__(self):
        logger.info(
            f"Starting {self.operation}",
            extra={
                "request_id": self.request_id,
                "operation": self.operation,
                "user_id": getattr(self.request.state, "user_id", None)
            }
        )
        return self
        
    def __exit__(self, exc_type, exc_val, exc_tb):
        duration = time.time() - self.start_time
        
        if exc_type:
            logger.error(
                f"{self.operation} failed",
                extra={
                    "request_id": self.request_id,
                    "operation": self.operation,
                    "duration_ms": round(duration * 1000, 2),
                    "error": str(exc_val),
                    "error_type": exc_type.__name__ if exc_type else None
                },
                exc_info=True
            )
        else:
            logger.info(
                f"{self.operation} completed",
                extra={
                    "request_id": self.request_id,
                    "operation": self.operation,
                    "duration_ms": round(duration * 1000, 2)
                }
            )
