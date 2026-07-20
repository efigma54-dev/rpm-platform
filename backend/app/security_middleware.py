
import os
import time
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from fastapi import Request, Response, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
import logging
import redis
import json
from collections import defaultdict, deque
import asyncio

logger = logging.getLogger(__name__)

class SecurityMiddleware(BaseHTTPMiddleware):
    """Comprehensive security middleware for production"""
    
    def __init__(self, app, redis_client: Optional[redis.Redis] = None):
        super().__init__(app)
        self.redis_client = redis_client
        self.rate_limits = defaultdict(lambda: defaultdict(deque))
        self.blocked_ips = set()
        self.suspicious_activities = defaultdict(list)
        
        # Security configuration
        self.security_headers = {
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "X-XSS-Protection": "1; mode=block",
            "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
            "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none';",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "Permissions-Policy": "geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=()"
        }
        
        # Rate limiting configuration
        self.rate_limits_config = {
            "global": {"requests": 1000, "window": 3600},
            "auth": {"requests": 10, "window": 300},
            "sms": {"requests": 5, "window": 3600},
            "api": {"requests": 100, "window": 60}
        }
    
    async def dispatch(self, request: Request, call_next):
        """Process request through security middleware"""
        start_time = time.time()
        client_ip = self.get_client_ip(request)
        
        try:
            # Security checks
            await self.check_ip_reputation(client_ip)
            await self.check_rate_limits(client_ip, request)
            await self.validate_request(request)
            
            # Process request
            response = await call_next(request)
            
            # Add security headers
            self.add_security_headers(response)
            
            # Log request
            await self.log_request(request, response, start_time, client_ip)
            
            return response
            
        except HTTPException as e:
            # Log security violation
            await self.log_security_violation(client_ip, request, str(e))
            raise
        except Exception as e:
            # Log unexpected error
            logger.error(f"Security middleware error: {e}")
            raise
    
    def get_client_ip(self, request: Request) -> str:
        """Get client IP address from request"""
        # Check for proxy headers
        forwarded_for = request.headers.get("X-Forwarded-For")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        
        real_ip = request.headers.get("X-Real-IP")
        if real_ip:
            return real_ip.strip()
        
        return request.client.host if request.client else "unknown"
    
    async def check_ip_reputation(self, ip: str):
        """Check IP reputation and block if suspicious"""
        if ip in self.blocked_ips:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="IP address blocked"
            )
        
        # Check Redis for blocked IPs
        if self.redis_client:
            blocked = await self.redis_client.get(f"blocked_ip:{ip}")
            if blocked:
                self.blocked_ips.add(ip)
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="IP address blocked"
                )
    
    async def check_rate_limits(self, ip: str, request: Request):
        """Check rate limits for IP and endpoint"""
        current_time = time.time()
        
        # Global rate limit
        await self.check_rate_limit(ip, "global", current_time)
        
        # Endpoint-specific rate limits
        path = request.url.path
        if "/auth" in path:
            await self.check_rate_limit(ip, "auth", current_time)
        elif "/sms" in path or "/phone" in path:
            await self.check_rate_limit(ip, "sms", current_time)
        elif "/api" in path:
            await self.check_rate_limit(ip, "api", current_time)
    
    async def check_rate_limit(self, ip: str, limit_type: str, current_time: float):
        """Check specific rate limit"""
        config = self.rate_limits_config.get(limit_type, {})
        max_requests = config.get("requests", 100)
        window_seconds = config.get("window", 3600)
        
        # Use Redis for distributed rate limiting
        if self.redis_client:
            key = f"rate_limit:{limit_type}:{ip}"
            current_count = await self.redis_client.incr(key)
            
            if current_count == 1:
                await self.redis_client.expire(key, window_seconds)
            
            if current_count > max_requests:
                logger.warning(f"Rate limit exceeded for {ip}: {limit_type}")
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Rate limit exceeded for {limit_type}"
                )
        else:
            # Fallback to in-memory rate limiting
            requests = self.rate_limits[ip][limit_type]
            
            # Remove old requests outside window
            while requests and requests[0] < current_time - window_seconds:
                requests.popleft()
            
            if len(requests) >= max_requests:
                logger.warning(f"Rate limit exceeded for {ip}: {limit_type}")
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Rate limit exceeded for {limit_type}"
                )
            
            requests.append(current_time)
    
    async def validate_request(self, request: Request):
        """Validate request for security issues"""
        # Check for common attack patterns
        user_agent = request.headers.get("User-Agent", "")
        
        # Block suspicious user agents
        suspicious_agents = [
            "sqlmap", "nikto", "nmap", "masscan", "zap", "burp",
            "scanner", "crawler", "bot", "spider"
        ]
        
        if any(agent in user_agent.lower() for agent in suspicious_agents):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
        
        # Check for large headers
        header_size = sum(len(str(value)) for value in request.headers.values())
        if header_size > 8192:  # 8KB limit
            raise HTTPException(
                status_code=status.HTTP_431_REQUEST_HEADER_FIELDS_TOO_LARGE,
                detail="Headers too large"
            )
        
        # Validate content type for POST/PUT requests
        if request.method in ["POST", "PUT", "PATCH"]:
            content_type = request.headers.get("Content-Type", "")
            if not content_type or "application/json" not in content_type:
                # Allow multipart/form-data for file uploads
                if "multipart/form-data" not in content_type:
                    raise HTTPException(
                        status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                        detail="Unsupported media type"
                    )
    
    def add_security_headers(self, response: Response):
        """Add security headers to response"""
        for header, value in self.security_headers.items():
            response.headers[header] = value
        
        # Remove server information
        response.headers.pop("Server", None)
        
        # Add nonce for CSP if needed
        if "Content-Security-Policy" in response.headers:
            nonce = secrets.token_urlsafe(16)
            csp = response.headers["Content-Security-Policy"]
            csp = csp.replace("'unsafe-inline'", f"'nonce-{nonce}'")
            response.headers["Content-Security-Policy"] = csp
            response.headers["X-CSP-Nonce"] = nonce
    
    async def log_request(self, request: Request, response: Response, start_time: float, ip: str):
        """Log request for security monitoring"""
        duration = time.time() - start_time
        
        log_data = {
            "timestamp": datetime.utcnow().isoformat(),
            "ip": ip,
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "duration": duration,
            "user_agent": request.headers.get("User-Agent", ""),
            "referer": request.headers.get("Referer", "")
        }
        
        # Log to file
        logger.info(f"Request: {json.dumps(log_data)}")
        
        # Store in Redis for real-time monitoring
        if self.redis_client:
            await self.redis_client.lpush("security_logs", json.dumps(log_data))
            await self.redis_client.ltrim("security_logs", 0, 9999)  # Keep last 10k logs
    
    async def log_security_violation(self, ip: str, request: Request, reason: str):
        """Log security violation"""
        violation_data = {
            "timestamp": datetime.utcnow().isoformat(),
            "ip": ip,
            "method": request.method,
            "path": request.url.path,
            "user_agent": request.headers.get("User-Agent", ""),
            "reason": reason,
            "severity": "high"
        }
        
        logger.warning(f"Security violation: {json.dumps(violation_data)}")
        
        # Store in Redis
        if self.redis_client:
            await self.redis_client.lpush("security_violations", json.dumps(violation_data))
            
            # Block IP if too many violations
            violation_key = f"violations:{ip}"
            count = await self.redis_client.incr(violation_key)
            await self.redis_client.expire(violation_key, 3600)  # 1 hour
            
            if count > 10:  # Block after 10 violations
                await self.redis_client.set(f"blocked_ip:{ip}", "1", ex=86400)  # 24 hours
                self.blocked_ips.add(ip)
    
    async def block_ip(self, ip: str, duration_hours: int = 24):
        """Block an IP address"""
        if self.redis_client:
            await self.redis_client.set(f"blocked_ip:{ip}", "1", ex=duration_hours * 3600)
        
        self.blocked_ips.add(ip)
        logger.warning(f"IP {ip} blocked for {duration_hours} hours")
    
    async def unblock_ip(self, ip: str):
        """Unblock an IP address"""
        if self.redis_client:
            await self.redis_client.delete(f"blocked_ip:{ip}")
        
        self.blocked_ips.discard(ip)
        logger.info(f"IP {ip} unblocked")
    
    def get_security_stats(self) -> Dict[str, Any]:
        """Get security statistics"""
        return {
            "blocked_ips": len(self.blocked_ips),
            "rate_limits": {
                limit_type: len(requests) 
                for limit_type, requests in self.rate_limits.items()
            },
            "suspicious_activities": len(self.suspicious_activities)
        }

class AuditMiddleware(BaseHTTPMiddleware):
    """Audit middleware for compliance and security"""
    
    def __init__(self, app):
        super().__init__(app)
        self.sensitive_operations = [
            "/auth/login", "/auth/register", "/auth/verify-phone",
            "/api/users", "/api/patients", "/api/admin"
        ]
    
    async def dispatch(self, request: Request, call_next):
        """Process request through audit middleware"""
        start_time = time.time()
        
        # Get user info if available
        user_id = getattr(request.state, 'user_id', None)
        
        # Process request
        response = await call_next(request)
        
        # Log sensitive operations
        if any(path in request.url.path for path in self.sensitive_operations):
            await self.log_sensitive_operation(request, response, user_id, start_time)
        
        return response
    
    async def log_sensitive_operation(self, request: Request, response: Response, user_id: Optional[str], start_time: float):
        """Log sensitive operations for audit"""
        audit_data = {
            "timestamp": datetime.utcnow().isoformat(),
            "user_id": user_id,
            "ip": self.get_client_ip(request),
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "duration": time.time() - start_time,
            "operation_type": self.get_operation_type(request.url.path)
        }
        
        logger.info(f"Audit: {json.dumps(audit_data)}")
        
        # Store in audit log
        if hasattr(self, 'redis_client') and self.redis_client:
            await self.redis_client.lpush("audit_logs", json.dumps(audit_data))
    
    def get_operation_type(self, path: str) -> str:
        """Get operation type from path"""
        if "/auth" in path:
            return "authentication"
        elif "/users" in path:
            return "user_management"
        elif "/patients" in path:
            return "patient_data"
        elif "/admin" in path:
            return "administration"
        else:
            return "general"
    
    def get_client_ip(self, request: Request) -> str:
        """Get client IP address"""
        forwarded_for = request.headers.get("X-Forwarded-For")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

class EncryptionMiddleware(BaseHTTPMiddleware):
    """Encryption middleware for sensitive data"""
    
    def __init__(self, app, encryption_key: str):
        super().__init__(app)
        self.encryption_key = encryption_key.encode()
    
    async def dispatch(self, request: Request, call_next):
        """Process request through encryption middleware"""
        # Decrypt request body if encrypted
        if request.headers.get("X-Encrypted") == "true":
            request = await self.decrypt_request(request)
        
        # Process request
        response = await call_next(request)
        
        # Encrypt response if needed
        if self.should_encrypt_response(request, response):
            response = await self.encrypt_response(response)
        
        return response
    
    async def decrypt_request(self, request: Request) -> Request:
        """Decrypt encrypted request body"""
        # Implementation for request decryption
        # This would decrypt the request body using the encryption key
        return request
    
    def should_encrypt_response(self, request: Request, response: Response) -> bool:
        """Determine if response should be encrypted"""
        # Encrypt sensitive data responses
        sensitive_paths = ["/api/users", "/api/patients", "/api/auth"]
        return any(path in request.url.path for path in sensitive_paths)
    
    async def encrypt_response(self, response: Response) -> Response:
        """Encrypt response body"""
        # Implementation for response encryption
        # This would encrypt the response body using the encryption key
        return response
