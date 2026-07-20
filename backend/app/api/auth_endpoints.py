"""
Authentication Endpoints for Hospital Management System
Complete Firebase and email/password authentication with database persistence
"""

from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime
import logging

from ..api.firebase_integration import get_firebase_manager
from ..core.security_validation import SecurityValidator
from ..core.firebase import firebase_service
from ..db import get_database
from ..db.user_ops import (
    create_user_profile,
    get_user_by_uid,
    get_user_by_email,
    update_last_login,
)

logger = logging.getLogger(__name__)
router = APIRouter()
security = HTTPBearer()

# ── Pydantic models ────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: str = Field(..., description="User email")
    password: str = Field(..., min_length=8, description="User password")
    first_name: str = Field(..., min_length=1, description="First name")
    last_name: str = Field(..., min_length=1, description="Last name")
    full_name: Optional[str] = Field(None, description="Full name (alternative to first/last)")
    phone: Optional[str] = Field(None, description="Phone number")
    date_of_birth: Optional[str] = Field(None, description="Date of birth (YYYY-MM-DD)")
    gender: Optional[str] = Field(None, description="Gender")
    role: str = Field(..., pattern="^(patient|doctor|nurse|admin)$", description="User role")
    # Optional: frontend sends the Firebase ID token after creating user client-side
    firebase_id_token: Optional[str] = Field(None, description="Firebase ID token (if created client-side)")

class UserLogin(BaseModel):
    email: str = Field(..., description="User email")
    password: str = Field(..., description="User password")

class TokenLogin(BaseModel):
    firebase_id_token: str = Field(..., description="Firebase ID token from client SDK")

class PhoneRegister(BaseModel):
    phone_number: str = Field(..., description="Phone number")
    first_name: str = Field(..., min_length=2, description="First name")
    last_name: str = Field(..., min_length=2, description="Last name")
    role: str = Field(..., pattern="^(patient|doctor|nurse|admin)$", description="User role")

class PhoneLogin(BaseModel):
    phone_number: str = Field(..., description="Phone number")
    verification_code: str = Field(..., min_length=6, max_length=6, description="Verification code")

class GoogleLogin(BaseModel):
    id_token: str = Field(..., description="Google ID token")

class PasswordReset(BaseModel):
    email: str = Field(..., description="User email")

class UserResponse(BaseModel):
    success: bool
    user_id: Optional[str] = None
    email: Optional[str] = None
    phone_number: Optional[str] = None
    role: Optional[str] = None
    display_name: Optional[str] = None
    token: Optional[str] = None
    message: Optional[str] = None
    error: Optional[str] = None

# ── Friendly error messages for Firebase error codes ──────────────────────────

FIREBASE_ERROR_MAP: Dict[str, str] = {
    "EMAIL_EXISTS": "This email address is already registered. Please sign in instead.",
    "auth/email-already-in-use": "This email address is already registered. Please sign in instead.",
    "auth/invalid-email": "The email address is not valid.",
    "auth/weak-password": "Password is too weak. Please use at least 8 characters with uppercase, lowercase, numbers, and symbols.",
    "auth/user-not-found": "No account found with this email address.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/user-disabled": "This account has been disabled. Please contact support.",
    "auth/too-many-requests": "Too many failed attempts. Please try again later.",
    "auth/network-request-failed": "Network error. Please check your connection and try again.",
    "INVALID_EMAIL": "The email address is not valid.",
    "WEAK_PASSWORD": "Password is too weak.",
    "USER_NOT_FOUND": "No account found with this email address.",
    "INVALID_PASSWORD": "Incorrect password. Please try again.",
}

def _friendly_error(raw: str) -> str:
    """Convert Firebase/backend error to a user-friendly message."""
    for key, msg in FIREBASE_ERROR_MAP.items():
        if key in raw:
            return msg
    return "An unexpected error occurred. Please try again."


# ── Registration ───────────────────────────────────────────────────────────────

@router.post("/register/email", response_model=UserResponse)
async def register_with_email(user_data: UserRegister):
    """
    Register user with email and password.

    Flow:
    1. Validate inputs
    2. Check for duplicate email in local DB
    3a. If firebase_id_token provided → verify token to get UID (user created client-side)
    3b. Else → create user in Firebase via Admin SDK
    4. Persist full profile to users table (SQLite / Supabase)
    5. Return success with role for dashboard redirect
    """
    try:
        # Validate inputs
        email = SecurityValidator.validate_email(user_data.email)
        first_name = SecurityValidator.sanitize_text_input(user_data.first_name, 100)
        last_name = SecurityValidator.sanitize_text_input(user_data.last_name, 100)
        role = SecurityValidator.sanitize_text_input(user_data.role, 20)
        phone = SecurityValidator.validate_phone(user_data.phone) if user_data.phone else None

        db = get_database()

        # Reject duplicate emails early
        existing = get_user_by_email(db, email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This email address is already registered. Please sign in instead.",
            )

        uid: Optional[str] = None
        display_name = user_data.full_name or f"{first_name} {last_name}"

        # ── Path A: Firebase ID token provided (user created client-side) ──────
        if user_data.firebase_id_token:
            decoded = firebase_service.verify_id_token(user_data.firebase_id_token)
            if not decoded:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid Firebase token. Please try registering again.",
                )
            uid = decoded.get("uid")
            # Set custom role claim so future tokens carry it
            if uid and firebase_service.is_initialized:
                firebase_service.set_custom_claims(uid, {"role": role})

        # ── Path B: Create user via Firebase Admin SDK ─────────────────────────
        else:
            password = SecurityValidator.sanitize_text_input(user_data.password, 128)
            firebase_manager = get_firebase_manager()
            result = firebase_manager.create_user_with_email_password(
                email=email,
                password=password,
                display_name=display_name,
            )

            if not result.get("success"):
                raw_err = result.get("error", "")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=_friendly_error(raw_err) if raw_err else "Registration failed. Please try again.",
                )
            uid = result.get("user_id")

        if not uid:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Could not obtain user ID. Please try again.",
            )

        # ── Persist profile to database ────────────────────────────────────────
        profile_data = {
            "id": uid,
            "first_name": first_name,
            "last_name": last_name,
            "email": email,
            "phone": phone,
            "date_of_birth": user_data.date_of_birth,
            "gender": user_data.gender or "other",
            "role": role,
            "profile_image_url": None,
            "email_verified": False,
            "status": "active",
        }

        created = create_user_profile(db, profile_data)
        if created is None:
            # User may have been created in Firebase already — still return success
            # so the client can proceed; a duplicate row would be a race condition.
            logger.warning(f"User profile may already exist for {email}, continuing…")

        logger.info(f"✅ User registered: {email} (uid={uid}, role={role})")

        return UserResponse(
            success=True,
            user_id=uid,
            email=email,
            role=role,
            display_name=display_name,
            message="Account created successfully",
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Registration error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error. Please try again.",
        )


# ── Token-based login (client created Firebase session) ───────────────────────

@router.post("/login/token", response_model=UserResponse)
async def login_with_token(request: TokenLogin):
    """
    Login by verifying a Firebase ID token obtained by the frontend SDK.
    Looks up user profile in DB and updates last_login.
    Returns user profile including role for dashboard routing.
    """
    try:
        decoded = firebase_service.verify_id_token(request.firebase_id_token)
        if not decoded:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired session. Please sign in again.",
            )

        uid = decoded.get("uid")
        email = decoded.get("email", "")

        db = get_database()

        # Look up profile (may not exist for very first sign-in before register completes)
        user = get_user_by_uid(db, uid) or get_user_by_email(db, email)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User profile not found. Please complete registration.",
            )

        update_last_login(db, uid)

        role = user.get("role", "patient")
        display_name = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip()

        logger.info(f"✅ Token login: {email} (role={role})")

        return UserResponse(
            success=True,
            user_id=uid,
            email=email,
            role=role,
            display_name=display_name,
            token=request.firebase_id_token,
            message="Signed in successfully",
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Token login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error. Please try again.",
        )


# ── Email/Password login ───────────────────────────────────────────────────────

@router.post("/login/email", response_model=UserResponse)
async def login_with_email(user_data: UserLogin):
    """
    Login with email and password.
    The frontend SDK signs in directly with Firebase, then sends the ID token here.
    This endpoint verifies the token and returns the user profile.
    """
    try:
        email = SecurityValidator.validate_email(user_data.email)
        password = SecurityValidator.sanitize_text_input(user_data.password, 128)

        firebase_manager = get_firebase_manager()
        result = firebase_manager.sign_in_with_email_password(
            email=email,
            password=password,
        )

        if not result.get("success"):
            raw_err = result.get("error", "")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=_friendly_error(raw_err) if raw_err else "Invalid email or password.",
            )

        uid = result.get("user_id")
        db = get_database()
        user = get_user_by_uid(db, uid) if uid else get_user_by_email(db, email)

        if user:
            update_last_login(db, uid or user.get("id", ""))
            role = user.get("role", "patient")
            display_name = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip()
        else:
            role = result.get("role", "patient")
            display_name = result.get("display_name", email.split("@")[0].title())

        logger.info(f"✅ Email login: {email}")

        return UserResponse(
            success=True,
            user_id=uid,
            email=email,
            role=role,
            display_name=display_name,
            token=result.get("token"),
            message="Signed in successfully",
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Email login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error. Please try again.",
        )


# ── Phone registration / login ─────────────────────────────────────────────────

@router.post("/register/phone", response_model=UserResponse)
async def register_with_phone(user_data: PhoneRegister):
    """Register user with phone number"""
    try:
        phone_number = SecurityValidator.validate_phone(user_data.phone_number)
        first_name = SecurityValidator.sanitize_text_input(user_data.first_name, 100)
        last_name = SecurityValidator.sanitize_text_input(user_data.last_name, 100)
        role = SecurityValidator.sanitize_text_input(user_data.role, 20)

        firebase_manager = get_firebase_manager()
        result = firebase_manager.create_user_with_phone(
            phone_number=phone_number,
            display_name=f"{first_name} {last_name}",
        )

        if result["success"]:
            logger.info(f"✅ Phone user registered: {phone_number}")
            return UserResponse(**result)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result.get("error", "Registration failed"),
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Phone registration error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


@router.post("/login/phone", response_model=UserResponse)
async def login_with_phone(user_data: PhoneLogin):
    """Login user with phone number and verification code"""
    try:
        phone_number = SecurityValidator.validate_phone(user_data.phone_number)
        verification_code = SecurityValidator.sanitize_text_input(user_data.verification_code, 6)

        firebase_manager = get_firebase_manager()
        result = firebase_manager.sign_in_with_phone(
            phone_number=phone_number,
            verification_code=verification_code,
        )

        if result["success"]:
            logger.info(f"✅ Phone login: {phone_number}")
            return UserResponse(**result)
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=result.get("error", "Invalid verification code"),
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Phone login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


# ── Google OAuth ───────────────────────────────────────────────────────────────

@router.post("/login/google", response_model=UserResponse)
async def login_with_google(user_data: GoogleLogin):
    """Login / register user with Google OAuth (via Firebase ID token)"""
    try:
        id_token = SecurityValidator.sanitize_text_input(user_data.id_token, 2048)

        # Verify Firebase ID token (issued after Google sign-in on client)
        decoded = firebase_service.verify_id_token(id_token)
        if decoded:
            uid = decoded.get("uid")
            email = decoded.get("email", "")
            name = decoded.get("name", "")
            parts = name.split(" ", 1) if name else ["", ""]
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ""

            db = get_database()
            user = get_user_by_uid(db, uid)

            if not user:
                # Auto-create profile for first-time Google sign-in
                create_user_profile(db, {
                    "id": uid,
                    "first_name": first_name,
                    "last_name": last_name,
                    "email": email,
                    "role": "patient",
                    "email_verified": True,
                })
                user = get_user_by_uid(db, uid)

            update_last_login(db, uid)
            role = (user or {}).get("role", "patient")
            display_name = f"{(user or {}).get('first_name', '')} {(user or {}).get('last_name', '')}".strip() or name

            logger.info(f"✅ Google login: {email}")
            return UserResponse(
                success=True,
                user_id=uid,
                email=email,
                role=role,
                display_name=display_name,
                token=id_token,
                message="Signed in successfully",
            )

        # Fallback to firebase_manager for mock mode
        firebase_manager = get_firebase_manager()
        result = firebase_manager.sign_in_with_google(id_token)

        if result["success"]:
            logger.info("✅ Google login (mock mode)")
            return UserResponse(**result)
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Google sign-in failed. Please try again.",
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Google login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


# ── Utility endpoints ──────────────────────────────────────────────────────────

@router.post("/send-verification-code")
async def send_verification_code(phone_number: str):
    """Send verification code to phone number"""
    try:
        phone_number = SecurityValidator.validate_phone(phone_number)
        firebase_manager = get_firebase_manager()
        result = firebase_manager.send_verification_code(phone_number)

        if result["success"]:
            logger.info(f"✅ Verification code sent to: {phone_number}")
            return {
                "success": True,
                "message": result.get("message", "Verification code sent"),
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result.get("error", "Failed to send verification code"),
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Send verification code error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


@router.post("/reset-password")
async def reset_password(user_data: PasswordReset):
    """Send password reset email"""
    try:
        email = SecurityValidator.validate_email(user_data.email)
        firebase_manager = get_firebase_manager()
        result = firebase_manager.reset_password(email)

        if result["success"]:
            logger.info(f"✅ Password reset link sent to: {email}")
            return {"success": True, "message": result.get("message", "Password reset link sent")}
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result.get("error", "Failed to send password reset"),
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Password reset error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


@router.get("/me")
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current user information via Firebase ID token"""
    try:
        token = credentials.credentials
        decoded = firebase_service.verify_id_token(token)
        if decoded:
            uid = decoded.get("uid")
            db = get_database()
            user = get_user_by_uid(db, uid)
            if user:
                return {
                    "success": True,
                    "user": {
                        "user_id": user["id"],
                        "email": user["email"],
                        "role": user["role"],
                        "display_name": f"{user.get('first_name', '')} {user.get('last_name', '')}".strip(),
                        "phone": user.get("phone"),
                        "date_of_birth": user.get("date_of_birth"),
                        "status": user.get("status"),
                        "email_verified": bool(user.get("email_verified")),
                    },
                }

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session.",
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Get current user error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


@router.post("/logout")
async def logout_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Logout current user (token revocation handled client-side via Firebase SDK)"""
    try:
        logger.info("✅ User logged out")
        return {"success": True, "message": "Logged out successfully"}
    except Exception as e:
        logger.error(f"❌ Logout error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )
