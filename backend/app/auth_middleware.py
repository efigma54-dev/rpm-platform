"""
Firebase Authentication Middleware
Enforces Firebase ID token verification on protected endpoints
"""
from fastapi import Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.base import BaseHTTPMiddleware
from typing import Optional, List
import logging
from app.core.firebase import firebase_service
from app.core.security import log_security_event, get_client_ip

logger = logging.getLogger(__name__)

class FirebaseAuthMiddleware(BaseHTTPMiddleware):
    """
    Middleware to enforce Firebase ID token verification on protected endpoints
    """
    
    def __init__(self, app, protected_paths: Optional[List[str]] = None, excluded_paths: Optional[List[str]] = None):
        super().__init__(app)
        # Paths that require authentication (default: all API endpoints except auth)
        self.protected_paths = protected_paths or [
            "/api/v1/",
            "/api/patients/",
            "/api/doctors/",
            "/api/vitals/",
            "/api/appointments/",
            "/api/medications/",
            "/api/reports/",
            "/api/admin/",
            "/api/monitoring/",
        ]
        # Paths that don't require authentication
        self.excluded_paths = excluded_paths or [
            "/health",
            "/",
            "/docs",
            "/redoc",
            "/openapi.json",
            "/api/firebase/complete/config",
            "/api/firebase/complete/verify-token",
            "/api/firebase/complete/google-signin",
            "/api/firebase/complete/phone-signin",
            "/api/firebase/complete/create-user",
            "/api/firebase/complete/health",
            "/api/firebase/phone/config",
            "/api/firebase/phone/send-code",
            "/api/firebase/phone/verify-code",
            "/api/errors/",
            "/metrics",
        ]
        self.security = HTTPBearer(auto_error=False)
    
    async def dispatch(self, request: Request, call_next):
        # Check if the path requires authentication
        path = request.url.path
        
        # Skip authentication for excluded paths
        if any(path.startswith(excluded_path) for excluded_path in self.excluded_paths):
            return await call_next(request)
        
        # Check if path is in protected paths
        requires_auth = any(path.startswith(protected_path) for protected_path in self.protected_paths)
        
        # Development mode: allow access without authentication
        if not requires_auth:
            return await call_next(request)
        
        # Production mode: verify Firebase ID token
        if requires_auth:
            # Extract Authorization header
            authorization = request.headers.get("authorization")
            
            if not authorization:
                log_security_event("missing_auth_header", {
                    "ip": get_client_ip(request),
                    "path": path,
                    "method": request.method,
                    "user_agent": request.headers.get("user-agent", "")
                })
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Authorization header required",
                    headers={"WWW-Authenticate": "Bearer"}
                )
            
            # Try to extract Bearer token
            try:
                credentials = HTTPAuthorizationCredentials(scheme="bearer", credentials=authorization.split(" ")[1])
                decoded_token = firebase_service.verify_id_token(credentials.credentials)
                
                if not decoded_token:
                    log_security_event("invalid_token", {
                        "ip": get_client_ip(request),
                        "path": path,
                        "method": request.method,
                        "user_agent": request.headers.get("user-agent", "")
                    })
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid or expired token",
                        headers={"WWW-Authenticate": "Bearer"}
                    )
                
                # Add user info to request state for downstream use
                request.state.user = {
                    "uid": decoded_token.get("uid"),
                    "email": decoded_token.get("email"),
                    "email_verified": decoded_token.get("email_verified", False),
                    "name": decoded_token.get("name"),
                    "picture": decoded_token.get("picture"),
                    "auth_time": decoded_token.get("auth_time"),
                    "firebase_data": decoded_token
                }
                
                log_security_event("successful_auth", {
                    "ip": get_client_ip(request),
                    "path": path,
                    "method": request.method,
                    "user_id": decoded_token.get("uid")
                })
                
                return await call_next(request)
            except Exception as e:
                log_security_event("auth_error", {
                    "ip": get_client_ip(request),
                    "path": path,
                    "method": request.method,
                    "error": str(e)
                })
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail=f"Authentication failed: {str(e)}",
                    headers={"WWW-Authenticate": "Bearer"}
                )
        else:
            # Development mode bypass - allow access without authentication
            return await call_next(request)
        
        if requires_auth:
            # Extract Authorization header
            authorization = request.headers.get("authorization")
            
            if not authorization:
                log_security_event("missing_auth_header", {
                    "ip": get_client_ip(request),
                    "path": path,
                    "method": request.method,
                    "user_agent": request.headers.get("user-agent", "")
                })
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Authorization header required",
                    headers={"WWW-Authenticate": "Bearer"}
                )
            
            # Try to extract Bearer token
            try:
                credentials = HTTPAuthorizationCredentials(scheme="bearer", credentials=authorization.split(" ")[1])
            except (IndexError, AttributeError):
                log_security_event("invalid_auth_format", {
                    "ip": get_client_ip(request),
                    "path": path,
                    "method": request.method,
                    "authorization_header": authorization[:50] + "..." if authorization else "None"
                })
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid authorization header format. Expected 'Bearer <token>'",
                    headers={"WWW-Authenticate": "Bearer"}
                )
            
            # Verify Firebase ID token
            if not firebase_service.app:
                logger.warning("Firebase service not available - allowing request in development mode")
                # In development, you might want to allow requests without Firebase
                # But in production, this should be blocked
                if os.getenv("APP_ENV") == "production":
                    raise HTTPException(
                        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                        detail="Authentication service unavailable"
                    )
                else:
                    return await call_next(request)
            
            # Verify the token
            try:
                decoded_token = firebase_service.verify_id_token(credentials.credentials)
                
                if not decoded_token:
                    log_security_event("invalid_token", {
                        "ip": get_client_ip(request),
                        "path": path,
                        "method": request.method,
                        "token_preview": credentials.credentials[:20] + "..." if credentials.credentials else "None"
                    })
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid or expired Firebase ID token"
                    )
                
                # Add user info to request state for use in endpoints
                request.state.user = decoded_token
                request.state.user_id = decoded_token.get('uid')
                request.state.user_email = decoded_token.get('email')
                request.state.user_role = decoded_token.get('role', 'user')
                
                # Log successful authentication
                logger.info(f"Authenticated user {decoded_token.get('uid')} ({decoded_token.get('email')}) accessing {path}")
                
            except Exception as e:
                log_security_event("token_verification_error", {
                    "ip": get_client_ip(request),
                    "path": path,
                    "method": request.method,
                    "error": str(e)
                })
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Token verification failed"
                )
        
        # Process the request
        response = await call_next(request)
        return response

class OptionalAuthMiddleware(BaseHTTPMiddleware):
    """
    Middleware that optionally verifies Firebase token if provided
    Used for endpoints that can work with or without authentication
    """
    
    def __init__(self, app):
        super().__init__(app)
        self.security = HTTPBearer(auto_error=False)
    
    async def dispatch(self, request: Request, call_next):
        # Try to get Authorization header
        authorization = request.headers.get("authorization")
        
        if authorization:
            try:
                credentials = HTTPAuthorizationCredentials(scheme="bearer", credentials=authorization.split(" ")[1])
                
                if firebase_service.app:
                    try:
                        decoded_token = firebase_service.verify_id_token(credentials.credentials)
                        if decoded_token:
                            # Add user info to request state
                            request.state.user = decoded_token
                            request.state.user_id = decoded_token.get('uid')
                            request.state.user_email = decoded_token.get('email')
                            request.state.user_role = decoded_token.get('role', 'user')
                            request.state.authenticated = True
                        else:
                            request.state.authenticated = False
                    except Exception as e:
                        logger.warning(f"Token verification failed: {e}")
                        request.state.authenticated = False
                else:
                    request.state.authenticated = False
            except (IndexError, AttributeError):
                request.state.authenticated = False
        else:
            request.state.authenticated = False
        
        return await call_next(request)

# Role-based access control decorator
def require_role(required_role: str):
    """
    Decorator to require specific user role
    """
    def decorator(func):
        async def wrapper(request: Request, *args, **kwargs):
            if not hasattr(request.state, 'user') or not request.state.user:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Authentication required"
                )
            
            user_role = request.state.user.get('role', 'user')
            custom_claims = request.state.user.get('custom_claims', {})
            
            # Check role in custom claims first, then in standard role field
            actual_role = custom_claims.get('role', user_role)
            
            if actual_role != required_role and actual_role != 'admin':
                log_security_event("insufficient_permissions", {
                    "ip": get_client_ip(request),
                    "path": request.url.path,
                    "method": request.method,
                    "user_id": request.state.user.get('uid'),
                    "required_role": required_role,
                    "actual_role": actual_role
                })
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Insufficient permissions. Required role: {required_role}"
                )
            
            return await func(request, *args, **kwargs)
        return wrapper
    return decorator

# Permission-based access control
def require_permission(permission: str):
    """
    Decorator to require specific permission
    """
    def decorator(func):
        async def wrapper(request: Request, *args, **kwargs):
            if not hasattr(request.state, 'user') or not request.state.user:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Authentication required"
                )
            
            custom_claims = request.state.user.get('custom_claims', {})
            permissions = custom_claims.get('permissions', [])
            
            if permission not in permissions and 'admin' not in permissions:
                log_security_event("insufficient_permissions", {
                    "ip": get_client_ip(request),
                    "path": request.url.path,
                    "method": request.method,
                    "user_id": request.state.user.get('uid'),
                    "required_permission": permission,
                    "user_permissions": permissions
                })
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Insufficient permissions. Required permission: {permission}"
                )
            
            return await func(request, *args, **kwargs)
        return wrapper
    return decorator

# Helper function to get current user from request
def get_current_user(request: Request) -> dict:
    """Get current authenticated user from request state"""
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )
    return request.state.user

# Helper function to get current user ID from request
def get_current_user_id(request: Request) -> str:
    """Get current authenticated user ID from request state"""
    if not hasattr(request.state, 'user_id') or not request.state.user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )
    return request.state.user_id
