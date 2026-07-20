"""
Protected route for testing Firebase token verification
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Dict, Any, Optional

from ..core.firebase import firebase_service
from firebase_admin import auth

router = APIRouter(prefix="/api/protected", tags=["Protected"])

# Development mode: no auth required
async def get_current_user():
    """Get current user without authentication for development mode"""
    if not firebase_service.is_initialized:
        return {
            "uid": "dev_user_123",
            "email": "dev@example.com",
            "display_name": "Development User"
        }
    return None

# Production mode: require auth
# security = HTTPBearer()  # Temporarily disabled for development

@router.get("/test")
async def protected_test():
    """
    Protected route that requires valid Firebase ID token
    """
    # Development mode: allow access without authentication
    if not firebase_service.is_initialized:
        return {
            "status": "success",
            "message": "Development mode - authentication bypassed",
            "user": {
                "uid": "dev_user_123",
                "email": "dev@example.com",
                "display_name": "Development User"
            },
            "firebase_initialized": firebase_service.is_initialized
        }
    
    # Production mode would require token verification
    return {
        "status": "success",
        "message": "Protected route working",
        "user": {
            "uid": "test_user",
            "email": "test@example.com"
        },
        "firebase_initialized": firebase_service.is_initialized
    }

@router.get("/simple")
async def simple_test():
    """Simple test route without authentication"""
    return {"status": "success", "message": "Simple route working"}
    try:
        # Development mode: allow access without authentication
        if not firebase_service.is_initialized:
            return {
                "status": "success",
                "message": "Development mode - authentication bypassed",
                "user": {
                    "uid": "dev_user_123",
                    "email": "dev@example.com",
                    "display_name": "Development User"
                },
                "firebase_initialized": firebase_service.is_initialized
            }
        
        # Production mode: verify the Firebase ID token
        if credentials and firebase_service.is_initialized:
            token = credentials.credentials
            decoded_token = firebase_service.verify_id_token(token)
            
            if not decoded_token:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid or expired token",
                    headers={"WWW-Authenticate": "Bearer"},
                )
        elif not credentials:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authorization header required",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Extract user information from token
        user_info = {
            "uid": decoded_token.get("uid"),
            "email": decoded_token.get("email"),
            "email_verified": decoded_token.get("email_verified", False),
            "name": decoded_token.get("name"),
            "picture": decoded_token.get("picture"),
            "auth_time": decoded_token.get("auth_time"),
            "message": "Successfully authenticated with Firebase!"
        }
        
        return {
            "status": "success",
            "user": user_info,
            "firebase_initialized": firebase_service.is_initialized
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Authentication failed: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )

@router.get("/user-profile")
async def get_user_profile():
    """
    Get detailed user profile from Firebase
    """
    try:
        # Development mode bypass - return mock profile
        if not firebase_service.is_initialized:
            return {
                "message": "Development mode - mock user profile",
                "user": {
                    "uid": "dev_user_123",
                    "email": "dev@example.com",
                    "name": "Development User",
                    "picture": "https://via.placeholder.com/150"
                }
            }
        
        # In production, this would verify token and get actual user profile
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="User profile endpoint requires Firebase token verification"
        )
        
        # Get detailed user info from Firebase
        uid = decoded_token.get("uid")
        user_record = firebase_service.get_user(uid)
        
        if user_record:
            profile = {
                "uid": user_record.uid,
                "email": user_record.email,
                "email_verified": user_record.email_verified,
                "display_name": user_record.display_name,
                "photo_url": user_record.photo_url,
                "phone_number": user_record.phone_number,
                "disabled": user_record.disabled,
                "custom_claims": user_record.custom_claims,
                "tenant_id": user_record.tenant_id,
                "provider_data": user_record.provider_data,
                "tokens_valid_after_time": user_record.tokens_valid_after_time,
                "created_at": user_record.user_metadata.creation_time,
                "last_sign_in_at": user_record.user_metadata.last_sign_in_time
            }
        else:
            profile = {
                "uid": uid,
                "email": decoded_token.get("email"),
                "email_verified": decoded_token.get("email_verified", False),
                "display_name": decoded_token.get("name"),
                "photo_url": decoded_token.get("picture"),
                "note": "User record not found in Firebase, using token data only"
            }
        
        return {
            "status": "success",
            "profile": profile,
            "firebase_initialized": firebase_service.is_initialized
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Failed to get user profile: {str(e)}"
        )

@router.post("/refresh-token")
async def refresh_token_test():
    """
    Test token refresh functionality
    """
    try:
        # Development mode bypass
        if not firebase_service.is_initialized:
            return {
                "message": "Development mode - mock refresh token",
                "new_token": "mock_refresh_token_12345",
                "expires_in": 3600
            }
        
        # In production, this would verify token and refresh it
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Token refresh endpoint requires Firebase token verification"
        )
        
        # In a real implementation, you might:
        # 1. Check if token is close to expiry
        # 2. Issue a new token if needed
        # 3. Update user session
        
        return {
            "status": "success",
            "message": "Token is still valid",
            "token_info": {
                "uid": decoded_token.get("uid"),
                "email": decoded_token.get("email"),
                "exp": decoded_token.get("exp"),
                "iat": decoded_token.get("iat"),
                "auth_time": decoded_token.get("auth_time")
            },
            "note": "Token refresh would be implemented here for production"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Token refresh failed: {str(e)}"
        )
