"""
Security module for RPM Platform
Implements comprehensive security measures including authentication, authorization, and protection
"""
import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from jose import jwt, JWTError
from fastapi import HTTPException, Security, status, Request, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials, OAuth2PasswordBearer
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
import re
import logging

# Security logging
logger = logging.getLogger(__name__)

# Rate limiting
limiter = Limiter(key_func=get_remote_address)
rate_limit_exception = RateLimitExceeded
app_limiter_exception_handler = _rate_limit_exceeded_handler

# Authentication schemes
bearer_scheme = HTTPBearer(auto_error=False)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token", auto_error=False)

# Security headers
def get_security_headers():
    """Get security headers with environment-specific CSP"""
    if settings.app_env == "development":
        # More permissive CSP for development (allows Swagger UI)
        csp = "default-src 'self' 'unsafe-inline' 'unsafe-eval'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https:; font-src 'self' data: https://cdn.jsdelivr.net; connect-src 'self' https://jnxftsxmmmllutqtlbhj.supabase.co https://rpm-platform-a2c6c.firebaseapp.com https://cdn.jsdelivr.net"
    else:
        # Strict CSP for production
        csp = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://jnxftsxmmmllutqtlbhj.supabase.co https://rpm-platform-a2c6c.firebaseapp.com"
    
    return {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "X-XSS-Protection": "1; mode=block",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains" if settings.app_env == "production" else "",
        "Content-Security-Policy": csp,
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "geolocation=(), microphone=(), camera=()"
    }

SECURITY_HEADERS = get_security_headers()

# Input validation patterns
EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
PHONE_REGEX = re.compile(r'^\+?1?\d{9,15}$')
SAFE_STRING_REGEX = re.compile(r'^[a-zA-Z0-9\s\-_.,@]+$')

# Blocked IPs and suspicious activity tracking
BLOCKED_IPS = set()
SUSPICIOUS_ACTIVITY = {}


def verify_token(credentials: Optional[HTTPAuthorizationCredentials] = Security(bearer_scheme)):
    """
    Verify JWT token with enhanced security checks
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No credentials provided",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    
    # Check if token is blacklisted
    if is_token_blacklisted(token):
        logger.warning(f"Blacklisted token used: {token[:10]}...")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked",
        )
    
    try:
        payload = jwt.decode(
            token,
            settings.supabase_jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
            options={"verify_exp": True, "verify_iat": True}
        )
        
        # Additional security checks
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload",
            )
        
        # Log authentication attempt
        logger.info(f"User authenticated: {user_id}")
        
        return payload
        
    except JWTError as e:
        logger.warning(f"JWT verification failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create access token with enhanced security
    """
    to_encode = data.copy()
    
    # Add security metadata
    to_encode.update({
        "iat": datetime.utcnow(),
        "jti": secrets.token_urlsafe(32),  # Unique token ID
        "type": "access"
    })
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    
    to_encode.update({"exp": expire})
    
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.secret_key, 
        algorithm=settings.algorithm
    )
    
    return encoded_jwt


def is_token_blacklisted(token: str) -> bool:
    """
    Check if token is blacklisted (simplified implementation)
    In production, use Redis or database for token blacklist
    """
    # This is a placeholder - implement proper token blacklisting
    return False


def validate_email(email: str) -> bool:
    """Validate email format"""
    return bool(EMAIL_REGEX.match(email))


def validate_phone(phone: str) -> bool:
    """Validate phone number format"""
    return bool(PHONE_REGEX.match(phone))


def validate_safe_string(input_str: str) -> bool:
    """Validate string contains only safe characters"""
    return bool(SAFE_STRING_REGEX.match(input_str))


def sanitize_input(input_str: str) -> str:
    """
    Sanitize user input to prevent XSS and injection attacks
    """
    if not input_str:
        return ""
    
    # Remove HTML tags and dangerous characters
    sanitized = re.sub(r'<[^>]*>', '', input_str)  # Remove HTML tags
    sanitized = re.sub(r'[<>"\';()&+]', '', sanitized)  # Remove dangerous characters
    
    # Remove common XSS patterns
    xss_patterns = [
        r'javascript:',
        r'vbscript:',
        r'onload=',
        r'onerror=',
        r'onclick=',
        r'onmouseover=',
        r'onfocus=',
        r'onblur=',
        r'onchange=',
        r'onsubmit=',
        r'eval\s*\(',
        r'alert\s*\(',
        r'confirm\s*\(',
        r'prompt\s*\('
    ]
    
    for pattern in xss_patterns:
        sanitized = re.sub(pattern, '', sanitized, flags=re.IGNORECASE)
    
    # Limit length and return
    return sanitized.strip()[:1000]


def hash_password(password: str) -> str:
    """
    Hash password using secure method
    """
    salt = secrets.token_hex(32)
    password_hash = hashlib.pbkdf2_hmac(
        'sha256', 
        password.encode('utf-8'), 
        salt.encode('utf-8'), 
        100000
    ).hex()
    return f"{salt}:{password_hash}"


def verify_password(password: str, hashed_password: str) -> bool:
    """
    Verify password against hash
    """
    try:
        salt, password_hash = hashed_password.split(':')
        computed_hash = hashlib.pbkdf2_hmac(
            'sha256', 
            password.encode('utf-8'), 
            salt.encode('utf-8'), 
            100000
        ).hex()
        return computed_hash == password_hash
    except ValueError:
        return False


def check_rate_limit(ip: str, endpoint: str) -> bool:
    """
    Check if IP has exceeded rate limits
    """
    current_time = datetime.utcnow()
    key = f"{ip}:{endpoint}"
    
    if key not in SUSPICIOUS_ACTIVITY:
        SUSPICIOUS_ACTIVITY[key] = {"count": 0, "reset_time": current_time + timedelta(hours=1)}
    
    activity = SUSPICIOUS_ACTIVITY[key]
    
    # Reset counter if time window expired
    if current_time > activity["reset_time"]:
        activity["count"] = 0
        activity["reset_time"] = current_time + timedelta(hours=1)
    
    # Increment counter
    activity["count"] += 1
    
    # Check if rate limit exceeded
    if activity["count"] > 100:  # 100 requests per hour
        BLOCKED_IPS.add(ip)
        logger.warning(f"IP {ip} blocked due to rate limit violation")
        return False
    
    return True


def is_ip_blocked(ip: str) -> bool:
    """Check if IP is blocked"""
    return ip in BLOCKED_IPS


def log_security_event(event_type: str, details: Dict[str, Any]):
    """
    Log security events for monitoring
    """
    logger.warning(f"SECURITY EVENT: {event_type} - {details}")


def get_client_ip(request: Request) -> str:
    """
    Get client IP address with proxy support
    """
    # Check for forwarded headers
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip
    
    return request.client.host


def add_security_headers(response):
    """
    Add security headers to HTTP response
    """
    for header, value in SECURITY_HEADERS.items():
        response.headers[header] = value
    return response


def validate_api_key(api_key: str) -> bool:
    """
    Validate API key for external integrations
    """
    # Implement secure API key validation
    # In production, use proper key management
    return len(api_key) >= 32 and api_key.startswith("rpm_")


class SecurityMiddleware:
    """
    Custom security middleware for comprehensive protection
    """
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            request = Request(scope, receive)
            client_ip = get_client_ip(request)
            
            # Check if IP is blocked
            if is_ip_blocked(client_ip):
                response = Response(
                    content="Access denied",
                    status_code=403
                )
                await response(scope, receive, send)
                return
            
            # Log suspicious activity
            user_agent = request.headers.get("user-agent", "")
            if "bot" in user_agent.lower() or "scanner" in user_agent.lower():
                log_security_event("suspicious_user_agent", {
                    "ip": client_ip,
                    "user_agent": user_agent
                })
        
        await self.app(scope, receive, send)


# CORS configuration for security
def get_cors_config():
    """
    Get secure CORS configuration
    """
    return {
        "allow_origins": settings.allowed_origins,
        "allow_credentials": True,
        "allow_methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": [
            "Authorization",
            "Content-Type",
            "X-Requested-With",
            "X-CSRF-Token"
        ],
        "expose_headers": ["X-Total-Count"],
        "max_age": 600
    }


# Security dependencies for FastAPI
async def get_current_user_optional(credentials: Optional[HTTPAuthorizationCredentials] = Security(bearer_scheme)):
    """
    Get current user without requiring authentication
    """
    if not credentials:
        return None
    
    try:
        return verify_token(credentials)
    except HTTPException:
        return None


async def get_current_user(credentials: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    """
    Get current user with required authentication
    """
    return verify_token(credentials)


async def get_admin_user(current_user: dict = Depends(get_current_user)):
    """
    Get current user with admin role verification
    """
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


# Security utilities
class SecurityUtils:
    """Utility class for security operations"""
    
    @staticmethod
    def generate_secure_token(length: int = 32) -> str:
        """Generate secure random token"""
        return secrets.token_urlsafe(length)
    
    @staticmethod
    def generate_session_id() -> str:
        """Generate secure session ID"""
        return SecurityUtils.generate_secure_token(64)
    
    @staticmethod
    def validate_session(session_id: str) -> bool:
        """Validate session ID format"""
        return len(session_id) >= 32 and session_id.replace("-", "").replace("_", "").isalnum()
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hash password using secure method"""
        return hash_password(password)
    
    @staticmethod
    def verify_password(password: str, hashed_password: str) -> bool:
        """Verify password against hash"""
        return verify_password(password, hashed_password)
    
    @staticmethod
    def encrypt_sensitive_data(data: str) -> str:
        """Encrypt sensitive data (placeholder)"""
        # Implement proper encryption in production
        return f"encrypted_{hashlib.sha256(data.encode()).hexdigest()}"
    
    @staticmethod
    def decrypt_sensitive_data(encrypted_data: str) -> str:
        """Decrypt sensitive data (placeholder)"""
        # Implement proper decryption in production
        return encrypted_data.replace("encrypted_", "")


class SecurityManager:
    """Security manager for handling sensitive data and security operations"""
    
    @staticmethod
    def mask_sensitive_data(data: str, visible_chars: int = 4) -> str:
        """Mask sensitive data showing only first and last few characters"""
        if not data or len(data) <= visible_chars * 2:
            return "*" * len(data)
        
        return data[:visible_chars] + "*" * (len(data) - visible_chars * 2) + data[-visible_chars:]
    
    @staticmethod
    def validate_input(input_string: str, input_type: str = "general") -> bool:
        """Validate input based on type"""
        if not input_string:
            return False
        
        if input_type == "email":
            return bool(EMAIL_REGEX.match(input_string))
        elif input_type == "phone":
            return bool(PHONE_REGEX.match(input_string))
        elif input_type == "safe_string":
            return bool(SAFE_STRING_REGEX.match(input_string))
        else:
            return len(input_string) > 0 and len(input_string) <= 1000
    
    @staticmethod
    def generate_secure_token(length: int = 32) -> str:
        """Generate secure random token"""
        return secrets.token_urlsafe(length)
    
    @staticmethod
    def is_safe_url(url: str) -> bool:
        """Check if URL is safe for redirect"""
        unsafe_patterns = ['javascript:', 'data:', 'vbscript:', 'file:']
        return not any(pattern in url.lower() for pattern in unsafe_patterns)
