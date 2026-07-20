"""
JWT Authentication Middleware for RPM Platform
Secure JWT token verification and user authentication
"""

import jwt
from jwt import PyJWTError
from fastapi import HTTPException, Request, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional, Dict, Any, List
from datetime import datetime, timedelta
import logging
from app.core.firebase import firebase_service
from app.core.config import settings

logger = logging.getLogger(__name__)

# JWT Bearer scheme
security = HTTPBearer(auto_error=False)

class JWTAuthMiddleware:
    """JWT Authentication and Authorization Middleware"""
    
    def __init__(self):
        self.firebase_service = firebase_service
        self.secret_key = settings.secret_key
        self.algorithm = settings.algorithm
    
    async def verify_firebase_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify Firebase ID token"""
        try:
            decoded_token = self.firebase_service.verify_id_token(token)
            if decoded_token:
                return {
                    "uid": decoded_token.get("uid"),
                    "email": decoded_token.get("email"),
                    "email_verified": decoded_token.get("email_verified", False),
                    "name": decoded_token.get("name"),
                    "picture": decoded_token.get("picture"),
                    "auth_provider": "firebase",
                    "token_type": "id_token"
                }
        except Exception as e:
            logger.warning(f"Firebase token verification failed: {e}")
        return None
    
    async def verify_custom_jwt(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify custom JWT token for internal services"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            
            # Check token expiration
            exp = payload.get("exp")
            if exp and datetime.fromtimestamp(exp) < datetime.utcnow():
                return None
            
            return {
                "uid": payload.get("sub"),
                "email": payload.get("email"),
                "role": payload.get("role", "user"),
                "permissions": payload.get("permissions", []),
                "auth_provider": "custom",
                "token_type": "access_token"
            }
        except PyJWTError as e:
            logger.warning(f"Custom JWT verification failed: {e}")
        return None
    
    async def get_current_user(self, request: Request) -> Optional[Dict[str, Any]]:
        """Get current authenticated user from request"""
        # Try to get token from Authorization header
        auth_header = request.headers.get("Authorization")
        if not auth_header:
            return None
        
        # Extract token
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
        else:
            return None
        
        # Try Firebase token first
        user_data = await self.verify_firebase_token(token)
        if user_data:
            return user_data
        
        # Try custom JWT
        user_data = await self.verify_custom_jwt(token)
        if user_data:
            return user_data
        
        return None
    
    async def require_auth(self, request: Request) -> Dict[str, Any]:
        """Require authentication - raise exception if not authenticated"""
        user = await self.get_current_user(request)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication required",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return user
    
    async def require_role(self, request: Request, required_roles: List[str]) -> Dict[str, Any]:
        """Require specific role(s)"""
        user = await self.require_auth(request)
        
        # For Firebase users, check role in user metadata
        if user.get("auth_provider") == "firebase":
            # You would need to fetch user role from database or Firebase custom claims
            user_role = await self.get_user_role(user["uid"])
            user["role"] = user_role
        else:
            user_role = user.get("role", "user")
        
        if user_role not in required_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {', '.join(required_roles)}",
            )
        
        return user
    
    async def get_user_role(self, user_uid: str) -> str:
        """Get user role from database or Firebase custom claims"""
        try:
            # Try to get from Firebase custom claims
            if self.firebase_service.app:
                firebase_user = self.firebase_service.get_user(user_uid)
                if firebase_user and firebase_user.custom_claims:
                    return firebase_user.custom_claims.get("role", "user")
            
            # Fallback to database lookup
            # This would query your user roles table
            return "user"  # Default role
        except Exception as e:
            logger.warning(f"Failed to get user role: {e}")
            return "user"

# Global JWT middleware instance
jwt_middleware = JWTAuthMiddleware()

# Dependency functions for FastAPI
async def get_current_user_optional(request: Request) -> Optional[Dict[str, Any]]:
    """Get current user (optional)"""
    return await jwt_middleware.get_current_user(request)

async def get_current_user_required(request: Request) -> Dict[str, Any]:
    """Get current user (required)"""
    return await jwt_middleware.require_auth(request)

async def require_admin(request: Request) -> Dict[str, Any]:
    """Require admin role"""
    return await jwt_middleware.require_role(request, ["admin"])

async def require_doctor(request: Request) -> Dict[str, Any]:
    """Require doctor role"""
    return await jwt_middleware.require_role(request, ["doctor", "admin"])

async def require_nurse(request: Request) -> Dict[str, Any]:
    """Require nurse role"""
    return await jwt_middleware.require_role(request, ["nurse", "doctor", "admin"])

# Decorator for route protection
def require_auth(roles: Optional[List[str]] = None):
    """Decorator to require authentication and optional roles"""
    def decorator(func):
        async def wrapper(request: Request, *args, **kwargs):
            if roles:
                return await jwt_middleware.require_role(request, roles)
            else:
                return await jwt_middleware.require_auth(request)
        return wrapper
    return decorator

# JWT token creation for internal services
def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
    return encoded_jwt

def create_refresh_token(data: Dict[str, Any]) -> str:
    """Create JWT refresh token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.refresh_token_expire_days)
    to_encode.update({"exp": expire, "type": "refresh"})
    
    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
    return encoded_jwt

async def verify_refresh_token(token: str) -> Optional[Dict[str, Any]]:
    """Verify refresh token"""
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        
        if payload.get("type") != "refresh":
            return None
        
        if datetime.fromtimestamp(payload.get("exp")) < datetime.utcnow():
            return None
        
        return payload
    except PyJWTError:
        return None

# Middleware for automatic user context injection
class JWTUserContextMiddleware:
    """Middleware to inject user context into request state"""
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            # Create request object for token verification
            request = Request(scope, receive)
            
            # Get user and add to scope state
            user = await jwt_middleware.get_current_user(request)
            scope["state"]["user"] = user
        
        await self.app(scope, receive, send)
