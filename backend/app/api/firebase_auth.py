"""
Firebase Authentication API Endpoints
"""
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from app.core.firebase import firebase_service, FirebaseUser

router = APIRouter(prefix="/api/firebase/auth", tags=["firebase-auth"])
security = HTTPBearer()

class FirebaseLoginRequest(BaseModel):
    """Firebase login request"""
    id_token: str

class FirebaseCreateUserRequest(BaseModel):
    """Firebase create user request"""
    email: str
    password: str
    display_name: Optional[str] = None

class FirebaseUpdateUserRequest(BaseModel):
    """Firebase update user request"""
    display_name: Optional[str] = None
    email: Optional[str] = None

class FirebaseAuthResponse(BaseModel):
    """Firebase auth response"""
    success: bool
    user: Optional[Dict[str, Any]] = None
    message: str
    token: Optional[str] = None

@router.post("/verify-token", response_model=FirebaseAuthResponse)
async def verify_firebase_token(request: FirebaseLoginRequest):
    """Verify Firebase ID token and return user info"""
    try:
        # Verify ID token
        decoded_token = firebase_service.verify_id_token(request.id_token)
        
        if not decoded_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Firebase ID token"
            )
        
        # Get user details from Firebase
        uid = decoded_token.get('uid')
        user = firebase_service.get_user(uid)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Create user response
        user_data = {
            "uid": user.uid,
            "email": user.email,
            "email_verified": user.email_verified,
            "display_name": user.display_name,
            "photo_url": user.photo_url,
            "phone_number": user.phone_number,
            "custom_claims": user.custom_claims,
            "firebase_data": decoded_token,
            "auth_provider": decoded_token.get('firebase', {}).get('sign_in_provider'),
            "auth_time": decoded_token.get('auth_time'),
            "exp": decoded_token.get('exp')
        }
        
        return FirebaseAuthResponse(
            success=True,
            user=user_data,
            message="Token verified successfully",
            token=request.id_token
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Token verification failed: {str(e)}"
        )

@router.post("/create-user", response_model=FirebaseAuthResponse)
async def create_firebase_user(request: FirebaseCreateUserRequest):
    """Create a new Firebase user"""
    try:
        user = firebase_service.create_user(
            email=request.email,
            password=request.password,
            display_name=request.display_name
        )
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create user"
            )
        
        user_data = {
            "uid": user.uid,
            "email": user.email,
            "email_verified": user.email_verified,
            "display_name": user.display_name,
            "photo_url": user.photo_url,
            "custom_claims": user.custom_claims
        }
        
        return FirebaseAuthResponse(
            success=True,
            user=user_data,
            message="User created successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"User creation failed: {str(e)}"
        )

@router.get("/user/{uid}", response_model=FirebaseAuthResponse)
async def get_firebase_user(uid: str):
    """Get Firebase user by UID"""
    try:
        user = firebase_service.get_user(uid)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user_data = {
            "uid": user.uid,
            "email": user.email,
            "email_verified": user.email_verified,
            "display_name": user.display_name,
            "photo_url": user.photo_url,
            "custom_claims": user.custom_claims
        }
        
        return FirebaseAuthResponse(
            success=True,
            user=user_data,
            message="User retrieved successfully"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get user: {str(e)}"
        )

@router.put("/user/{uid}", response_model=FirebaseAuthResponse)
async def update_firebase_user(uid: str, request: FirebaseUpdateUserRequest):
    """Update Firebase user"""
    try:
        update_data = {}
        if request.display_name:
            update_data['display_name'] = request.display_name
        if request.email:
            update_data['email'] = request.email
        
        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields to update"
            )
        
        user = firebase_service.update_user(uid, **update_data)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user_data = {
            "uid": user.uid,
            "email": user.email,
            "email_verified": user.email_verified,
            "display_name": user.display_name,
            "photo_url": user.photo_url,
            "custom_claims": user.custom_claims
        }
        
        return FirebaseAuthResponse(
            success=True,
            user=user_data,
            message="User updated successfully"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user: {str(e)}"
        )

@router.delete("/user/{uid}", response_model=FirebaseAuthResponse)
async def delete_firebase_user(uid: str):
    """Delete Firebase user"""
    try:
        success = firebase_service.delete_user(uid)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found or deletion failed"
            )
        
        return FirebaseAuthResponse(
            success=True,
            message="User deleted successfully"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete user: {str(e)}"
        )

@router.post("/user/{uid}/claims", response_model=FirebaseAuthResponse)
async def set_user_claims(uid: str, claims: Dict[str, Any]):
    """Set custom claims for Firebase user"""
    try:
        success = firebase_service.set_custom_claims(uid, claims)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to set custom claims"
            )
        
        return FirebaseAuthResponse(
            success=True,
            message="Custom claims set successfully"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to set custom claims: {str(e)}"
        )

@router.get("/users", response_model=Dict[str, Any])
async def list_firebase_users(limit: int = 1000):
    """List Firebase users"""
    try:
        users = firebase_service.list_users(limit)
        
        users_data = []
        for user in users:
            users_data.append({
                "uid": user.uid,
                "email": user.email,
                "email_verified": user.email_verified,
                "display_name": user.display_name,
                "photo_url": user.photo_url,
                "custom_claims": user.custom_claims
            })
        
        return {
            "success": True,
            "users": users_data,
            "count": len(users_data),
            "message": "Users retrieved successfully"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list users: {str(e)}"
        )

@router.get("/health")
async def firebase_health_check():
    """Check Firebase service health"""
    try:
        # Try to get Firebase app status
        app_status = firebase_service.app is not None
        
        return {
            "firebase_initialized": app_status,
            "status": "healthy" if app_status else "unhealthy",
            "message": "Firebase service is operational" if app_status else "Firebase service not initialized"
        }
    except Exception as e:
        return {
            "firebase_initialized": False,
            "status": "error",
            "message": f"Firebase service error: {str(e)}"
        }
