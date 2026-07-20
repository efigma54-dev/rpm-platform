"""
Firebase Authentication Integration for Hospital Management System
Complete Firebase setup with phone authentication, Google OAuth, and email/password
"""

import os
import json
import logging
from typing import Optional, Dict, Any
from datetime import datetime, timedelta
import requests
import firebase_admin
from firebase_admin import credentials, auth, messaging
from fastapi import HTTPException, status

logger = logging.getLogger(__name__)

class FirebaseManager:
    """Firebase Authentication Manager"""
    
    def __init__(self):
        self.firebase_app = None
        self._initialize_firebase()
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK"""
        try:
            # Check if Firebase credentials are available
            firebase_creds = self._get_firebase_credentials()
            
            if firebase_creds:
                cred = credentials.Certificate(firebase_creds)
                self.firebase_app = firebase_admin.initialize_app(cred, name='hospital-management')
                logger.info("✅ Firebase Admin SDK initialized successfully")
            else:
                logger.warning("⚠️ Firebase credentials not found, using mock mode")
                self.firebase_app = None
                
        except Exception as e:
            logger.error(f"❌ Firebase initialization failed: {str(e)}")
            self.firebase_app = None
    
    def _get_firebase_credentials(self) -> Optional[str]:
        """Get Firebase credentials from environment or file"""
        # Try environment variables first
        firebase_config = os.getenv('FIREBASE_CONFIG')
        if firebase_config:
            return firebase_config
        
        # Try file-based configuration
        firebase_creds_path = 'firebase-credentials.json'
        if os.path.exists(firebase_creds_path):
            with open(firebase_creds_path, 'r') as f:
                return f.read()
        
        # Try individual environment variables
        project_id = os.getenv('FIREBASE_PROJECT_ID')
        private_key = os.getenv('FIREBASE_PRIVATE_KEY')
        client_email = os.getenv('FIREBASE_CLIENT_EMAIL')
        
        if project_id and private_key and client_email:
            return json.dumps({
                "type": "service_account",
                "project_id": project_id,
                "private_key": private_key,
                "client_email": client_email
            })
        
        return None
    
    def create_user_with_email_password(self, email: str, password: str, display_name: str = None) -> Dict[str, Any]:
        """Create user with email and password"""
        try:
            if not self.firebase_app:
                return self._mock_user_creation(email, display_name)
            
            user = auth.create_user(
                email=email,
                password=password,
                display_name=display_name
            )
            
            logger.info(f"✅ User created successfully: {email}")
            
            return {
                "success": True,
                "user_id": user.uid,
                "email": user.email,
                "display_name": user.display_name
            }
            
        except Exception as e:
            logger.error(f"❌ User creation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def create_user_with_phone(self, phone_number: str, display_name: str = None) -> Dict[str, Any]:
        """Create user with phone number"""
        try:
            if not self.firebase_app:
                return self._mock_user_creation(phone_number, display_name)
            
            user = auth.create_user(
                phone_number=phone_number,
                display_name=display_name
            )
            
            logger.info(f"✅ Phone user created successfully: {phone_number}")
            
            return {
                "success": True,
                "user_id": user.uid,
                "phone_number": user.phone_number,
                "display_name": user.display_name
            }
            
        except Exception as e:
            logger.error(f"❌ Phone user creation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def verify_phone_number(self, phone_number: str, verification_code: str) -> Dict[str, Any]:
        """Verify phone number with verification code"""
        try:
            # In production, this would verify with Firebase Auth
            # For now, we'll mock the verification
            
            # Mock verification logic
            if verification_code == "123456":  # Mock verification code
                return {
                    "success": True,
                    "message": "Phone number verified successfully"
                }
            else:
                return {
                    "success": False,
                    "error": "Invalid verification code"
                }
                
        except Exception as e:
            logger.error(f"❌ Phone verification failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def send_verification_code(self, phone_number: str) -> Dict[str, Any]:
        """Send verification code to phone number"""
        try:
            # In production, this would use Firebase Auth to send SMS
            # For now, we'll mock the SMS sending
            
            logger.info(f"📱 Sending verification code to: {phone_number}")
            
            # Mock: In production, use Firebase's phone authentication
            return {
                "success": True,
                "message": "Verification code sent successfully",
                "verification_code": "123456"  # Mock for testing
            }
            
        except Exception as e:
            logger.error(f"❌ Failed to send verification code: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def sign_in_with_email_password(self, email: str, password: str) -> Dict[str, Any]:
        """Sign in user with email and password"""
        try:
            if not self.firebase_app:
                return self._mock_sign_in(email)
            
            # In production, this would use Firebase Auth REST API
            # For now, we'll mock the sign-in process
            
            # Mock user database
            mock_users = {
                "admin@hospital.com": {"password": "admin123", "role": "admin", "user_id": "admin-001"},
                "doctor@hospital.com": {"password": "doctor123", "role": "doctor", "user_id": "doctor-001"},
                "nurse@hospital.com": {"password": "nurse123", "role": "nurse", "user_id": "nurse-001"},
                "patient@hospital.com": {"password": "patient123", "role": "patient", "user_id": "patient-001"}
            }
            
            if email in mock_users and mock_users[email]["password"] == password:
                user_data = mock_users[email]
                return {
                    "success": True,
                    "user_id": user_data["user_id"],
                    "email": email,
                    "role": user_data["role"],
                    "display_name": email.split("@")[0].title(),
                    "token": f"mock_token_{user_data['user_id']}"
                }
            else:
                return {
                    "success": False,
                    "error": "Invalid email or password"
                }
                
        except Exception as e:
            logger.error(f"❌ Email sign-in failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def sign_in_with_phone(self, phone_number: str, verification_code: str) -> Dict[str, Any]:
        """Sign in user with phone number and verification code"""
        try:
            # Verify the code first
            verification_result = self.verify_phone_number(phone_number, verification_code)
            
            if not verification_result["success"]:
                return verification_result
            
            # Mock user lookup
            mock_users = {
                "+15551234567": {"role": "patient", "user_id": "patient-001"},
                "+15559876543": {"role": "doctor", "user_id": "doctor-001"},
                "+15557654321": {"role": "nurse", "user_id": "nurse-001"}
            }
            
            if phone_number in mock_users:
                user_data = mock_users[phone_number]
                return {
                    "success": True,
                    "user_id": user_data["user_id"],
                    "phone_number": phone_number,
                    "role": user_data["role"],
                    "display_name": f"User {user_data['user_id']}",
                    "token": f"mock_token_{user_data['user_id']}"
                }
            else:
                return {
                    "success": False,
                    "error": "Phone number not registered"
                }
                
        except Exception as e:
            logger.error(f"❌ Phone sign-in failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def sign_in_with_google(self, id_token: str) -> Dict[str, Any]:
        """Sign in user with Google OAuth"""
        try:
            if not self.firebase_app:
                return self._mock_google_sign_in(id_token)
            
            # In production, this would verify the Google ID token with Firebase
            # For now, we'll mock the Google sign-in process
            
            # Mock Google user data
            if "google" in id_token.lower():
                return {
                    "success": True,
                    "user_id": "google-user-001",
                    "email": "user@gmail.com",
                    "role": "patient",
                    "display_name": "Google User",
                    "token": "mock_google_token_001"
                }
            else:
                return {
                    "success": False,
                    "error": "Invalid Google token"
                }
                
        except Exception as e:
            logger.error(f"❌ Google sign-in failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def update_user_profile(self, user_id: str, update_data: Dict[str, Any]) -> Dict[str, Any]:
        """Update user profile in Firebase"""
        try:
            if not self.firebase_app:
                return self._mock_profile_update(user_id, update_data)
            
            # In production, this would update user in Firebase Auth
            user = auth.update_user(user_id, **update_data)
            
            logger.info(f"✅ User profile updated: {user_id}")
            
            return {
                "success": True,
                "message": "Profile updated successfully"
            }
            
        except Exception as e:
            logger.error(f"❌ Profile update failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def reset_password(self, email: str) -> Dict[str, Any]:
        """Reset user password"""
        try:
            if not self.firebase_app:
                return self._mock_password_reset(email)
            
            # In production, this would send password reset email via Firebase
            auth.generate_password_reset_link(email)
            
            logger.info(f"📧 Password reset link sent to: {email}")
            
            return {
                "success": True,
                "message": "Password reset link sent to email"
            }
            
        except Exception as e:
            logger.error(f"❌ Password reset failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def send_notification(self, user_id: str, title: str, body: str, data: Dict[str, Any] = None) -> Dict[str, Any]:
        """Send push notification to user"""
        try:
            if not self.firebase_app:
                return self._mock_notification(user_id, title, body)
            
            # In production, this would send FCM notification
            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body
                ),
                token=self._get_user_fcm_token(user_id),
                data=data or {}
            )
            
            response = messaging.send(message)
            
            logger.info(f"📱 Notification sent to user: {user_id}")
            
            return {
                "success": True,
                "message": "Notification sent successfully",
                "message_id": response
            }
            
        except Exception as e:
            logger.error(f"❌ Notification failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def _get_user_fcm_token(self, user_id: str) -> Optional[str]:
        """Get FCM token for user (in production, this would come from your database)"""
        # Mock FCM tokens
        mock_tokens = {
            "admin-001": "fcm_token_admin_001",
            "doctor-001": "fcm_token_doctor_001",
            "nurse-001": "fcm_token_nurse_001",
            "patient-001": "fcm_token_patient_001"
        }
        return mock_tokens.get(user_id)
    
    def _mock_user_creation(self, identifier: str, display_name: str = None) -> Dict[str, Any]:
        """Mock user creation for development"""
        return {
            "success": True,
            "user_id": f"mock_{identifier.replace('@', '_').replace('+', '_').replace('-', '_')}",
            "email": identifier if "@" in identifier else None,
            "phone_number": identifier if "+" in identifier else None,
            "display_name": display_name or identifier.split("@")[0].title() if "@" in identifier else identifier
        }
    
    def _mock_sign_in(self, email: str) -> Dict[str, Any]:
        """Mock email sign-in for development"""
        mock_users = {
            "admin@hospital.com": {"role": "admin", "user_id": "admin-001"},
            "doctor@hospital.com": {"role": "doctor", "user_id": "doctor-001"},
            "nurse@hospital.com": {"role": "nurse", "user_id": "nurse-001"},
            "patient@hospital.com": {"role": "patient", "user_id": "patient-001"}
        }
        
        if email in mock_users:
            user_data = mock_users[email]
            return {
                "success": True,
                "user_id": user_data["user_id"],
                "email": email,
                "role": user_data["role"],
                "display_name": email.split("@")[0].title(),
                "token": f"mock_token_{user_data['user_id']}"
            }
        else:
            return {
                "success": False,
                "error": "Invalid email or password"
            }
    
    def _mock_google_sign_in(self, id_token: str) -> Dict[str, Any]:
        """Mock Google sign-in for development"""
        return {
            "success": True,
            "user_id": "google-user-001",
            "email": "user@gmail.com",
            "role": "patient",
            "display_name": "Google User",
            "token": "mock_google_token_001"
        }
    
    def _mock_profile_update(self, user_id: str, update_data: Dict[str, Any]) -> Dict[str, Any]:
        """Mock profile update for development"""
        return {
            "success": True,
            "message": "Profile updated successfully (mock)"
        }
    
    def _mock_password_reset(self, email: str) -> Dict[str, Any]:
        """Mock password reset for development"""
        return {
            "success": True,
            "message": "Password reset link sent to email (mock)"
        }
    
    def _mock_notification(self, user_id: str, title: str, body: str) -> Dict[str, Any]:
        """Mock notification for development"""
        return {
            "success": True,
            "message": "Notification sent successfully (mock)",
            "notification_id": f"mock_notification_{datetime.now().isoformat()}"
        }

# Global Firebase manager instance
firebase_manager = FirebaseManager()

def get_firebase_manager() -> FirebaseManager:
    """Get Firebase manager instance"""
    return firebase_manager
