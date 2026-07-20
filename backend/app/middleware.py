
import time
import uuid
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from app.metrics import metrics_collector
import logging

logger = logging.getLogger(__name__)

class MonitoringMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Generate unique request ID
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        # Record start time
        start_time = time.time()
        
        # Log request
        logger.info(f"Request started: {request.method} {request.url.path} [{request_id}]")
        
        # Process request
        try:
            response = await call_next(request)
            
            # Calculate response time
            response_time = (time.time() - start_time) * 1000  # Convert to milliseconds
            
            # Record metrics
            metrics_collector.record_api_response_time(request.url.path, response_time)
            
            # Log response
            logger.info(f"Request completed: {request.method} {request.url.path} [{request_id}] - "
                       f"Status: {response.status_code} - Time: {response_time:.2f}ms")
            
            # Add response headers
            response.headers["X-Request-ID"] = request_id
            response.headers["X-Response-Time"] = f"{response_time:.2f}"
            
            return response
            
        except Exception as e:
            # Calculate response time for failed requests
            response_time = (time.time() - start_time) * 1000
            
            # Record error
            metrics_collector.record_error_rate("api", 1.0)
            
            # Log error
            logger.error(f"Request failed: {request.method} {request.url.path} [{request_id}] - "
                        f"Error: {str(e)} - Time: {response_time:.2f}ms")
            
            # Re-raise the exception
            raise

class SecurityMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Add security headers
        response = await call_next(request)
        
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        
        return response
