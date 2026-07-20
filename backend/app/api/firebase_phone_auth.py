"""
Firebase Phone Authentication API Endpoints
"""
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.core.firebase import firebase_service

router = APIRouter(prefix="/api/firebase/phone", tags=["firebase-phone-auth"])

class PhoneAuthRequest(BaseModel):
    """Phone authentication request"""
    phone_number: str
    recaptcha_token: Optional[str] = None

class PhoneVerifyRequest(BaseModel):
    """Phone verification request"""
    phone_number: str
    verification_code: str
    verification_id: str

class PhoneAuthResponse(BaseModel):
    """Phone auth response"""
    success: bool
    verification_id: Optional[str] = None
    user: Optional[Dict[str, Any]] = None
    message: str

@router.post("/send-code", response_model=PhoneAuthResponse)
async def send_phone_verification_code(request: PhoneAuthRequest):
    """Send verification code to phone number"""
    try:
        if not firebase_service.app:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Firebase service not available"
            )
        
        # For now, return a mock verification ID
        # In production, this would integrate with Firebase phone auth
        verification_id = f"mock_verification_{request.phone_number.replace('+', '')}"
        
        return PhoneAuthResponse(
            success=True,
            verification_id=verification_id,
            message="Verification code sent successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send verification code: {str(e)}"
        )

@router.post("/verify-code", response_model=PhoneAuthResponse)
async def verify_phone_code(request: PhoneVerifyRequest):
    """Verify phone number with code"""
    try:
        if not firebase_service.app:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Firebase service not available"
            )
        
        # Mock verification for development
        if request.verification_code == "123456":
            # Create mock user data
            user_data = {
                "uid": f"phone_user_{request.phone_number.replace('+', '')}",
                "email": None,
                "email_verified": False,
                "display_name": f"User {request.phone_number}",
                "photo_url": None,
                "phone_number": request.phone_number,
                "auth_provider": "phone",
                "auth_time": "2024-01-01T00:00:00Z"
            }
            
            return PhoneAuthResponse(
                success=True,
                user=user_data,
                message="Phone verification successful"
            )
        else:
            return PhoneAuthResponse(
                success=False,
                message="Invalid verification code"
            )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Phone verification failed: {str(e)}"
        )

@router.post("/check-status/{phone_number}")
async def check_phone_auth_status(phone_number: str):
    """Check authentication status for phone number"""
    try:
        # Mock implementation
        return {
            "phone_number": phone_number,
            "is_registered": False,
            "last_verification": None,
            "message": "Phone number status checked"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to check phone status: {str(e)}"
        )
