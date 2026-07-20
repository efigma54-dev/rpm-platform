from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.db import get_database
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)
security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verify JWT token and return user info"""
    try:
        token = credentials.credentials
        
        # Mock token validation for development
        mock_tokens = {
            "test_token": {
                "user_id": "admin-001",
                "email": "admin@hospital.com",
                "role": "admin",
                "display_name": "Admin User"
            },
            "mock_token_admin-001": {
                "user_id": "admin-001",
                "email": "admin@hospital.com",
                "role": "admin",
                "display_name": "Admin User"
            },
            "mock_token_doctor-001": {
                "user_id": "doctor-001",
                "email": "doctor@hospital.com",
                "role": "doctor",
                "display_name": "Dr. John Smith"
            },
            "mock_token_nurse-001": {
                "user_id": "nurse-001",
                "email": "nurse@hospital.com",
                "role": "nurse",
                "display_name": "Jane Johnson"
            },
            "mock_token_patient-001": {
                "user_id": "patient-001",
                "email": "patient@hospital.com",
                "role": "patient",
                "display_name": "Alice Williams"
            }
        }
        
        user_info = mock_tokens.get(token)
        if user_info:
            return user_info
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
    except Exception as e:
        logger.error(f"Authentication error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

async def get_current_active_user(current_user = Depends(get_current_user)):
    """Check if current user is active"""
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    return current_user

async def get_doctor_user(current_user = Depends(get_current_user)):
    """Check if current user is a doctor"""
    user_role = current_user.get("role", "patient")
    
    if user_role not in ["doctor", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Doctor role required."
        )
    
    return current_user

async def get_patient_user(current_user = Depends(get_current_user)):
    """Check if current user is a patient"""
    user_role = current_user.get("role", "patient")
    
    if user_role not in ["patient", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Patient role required."
        )
    
    return current_user

async def get_nurse_user(current_user = Depends(get_current_user)):
    """Check if current user is a nurse"""
    user_role = current_user.get("role", "patient")
    
    if user_role not in ["nurse", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Nurse role required."
        )
    
    return current_user

async def get_admin_user(current_user = Depends(get_current_user)):
    """Check if current user is an admin"""
    user_role = current_user.get("role", "patient")
    
    if user_role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Admin role required."
        )
    
    return current_user

async def get_appointment_access(
    appointment_id: str,
    current_user = Depends(get_current_user)
):
    """Check if user has access to specific appointment"""
    try:
        # Get appointment details
        appointment_result = supabase_client.table('appointments').select('*').eq('id', appointment_id).execute()
        
        if not appointment_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found"
            )
        
        appointment = appointment_result.data[0]
        user_metadata = current_user.user_metadata or {}
        user_role = user_metadata.get("role", "patient")
        
        # Check access based on role
        if user_role == "admin":
            # Admin has full access
            return appointment
        elif user_role == "doctor":
            # Doctor can access their own appointments
            if appointment.doctor_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only access your own appointments."
                )
            return appointment
        elif user_role == "patient":
            # Patient can access their own appointments
            if appointment.patient_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only access your own appointments."
                )
            return appointment
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Invalid user role."
            )
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Appointment access check error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )
