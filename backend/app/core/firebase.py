"""
Firebase Configuration and Authentication Service
"""
import os
import firebase_admin
from firebase_admin import credentials, auth
from typing import Optional, Dict, Any
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

def initialize_firebase():
    """Initialize Firebase Admin SDK"""
    if not firebase_admin._apps:
        try:
            # Get environment variables with null checking
            project_id = os.getenv("FIREBASE_PROJECT_ID")
            private_key = os.getenv("FIREBASE_PRIVATE_KEY")
            client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
            
            # Check if we have all required Firebase credentials
            if not project_id or not private_key or not client_email:
                print("Firebase: Development mode - missing credentials, skipping initialization")
                print(f"Firebase Debug - Project ID: {project_id}")
                print(f"Firebase Debug - Private Key: {'Present' if private_key else 'Missing'}")
                print(f"Firebase Debug - Client Email: {client_email}")
                # For development, continue without Firebase
                return False
            else:
                print("Firebase Debug - All credentials found, attempting initialization...")
                cred = credentials.Certificate({
                    "type": "service_account",
                    "project_id": project_id,
                    "private_key": private_key.replace("\\n", "\n"),
                    "client_email": client_email,
                    "token_uri": "https://oauth2.googleapis.com/token",
                })
                
                firebase_admin.initialize_app(cred)
                print("Firebase: Successfully initialized")
                return True
        except Exception as e:
            print(f"Firebase initialization error: {e}")
            # For development, continue without Firebase
            return False
    return True

# Initialize Firebase when module is loaded (after environment is set up)
_firebase_initialized = initialize_firebase()

class FirebaseUser:
    """Firebase user model"""
    def __init__(self, uid: str, email: str, email_verified: bool, display_name: Optional[str] = None, 
                 photo_url: Optional[str] = None, custom_claims: Optional[Dict[str, Any]] = None):
        self.uid = uid
        self.email = email
        self.email_verified = email_verified
        self.display_name = display_name
        self.photo_url = photo_url
        self.custom_claims = custom_claims or {}

class FirebaseService:
    """Firebase service wrapper"""
    
    def __init__(self):
        """Initialize Firebase service"""
        self.is_initialized = _firebase_initialized
        self.app = firebase_admin.get_app() if _firebase_initialized else None
    
    def verify_id_token(self, id_token: str) -> Optional[Dict[str, Any]]:
        """Verify Firebase ID token"""
        try:
            if not self.is_initialized:
                raise Exception("Firebase not initialized")
            
            decoded_token = auth.verify_id_token(id_token)
            return decoded_token
        except Exception as e:
            print(f"Token verification error: {e}")
            return None
    
    def get_user(self, uid: str) -> Optional[auth.UserRecord]:
        """Get user by UID"""
        try:
            if not self.is_initialized:
                raise Exception("Firebase not initialized")
            
            user = auth.get_user(uid)
            return user
        except Exception as e:
            print(f"Get user error: {e}")
            return None
    
    def create_user(self, email: str, password: str, display_name: Optional[str] = None) -> Optional[auth.UserRecord]:
        """Create a new user"""
        try:
            if not self.is_initialized:
                raise Exception("Firebase not initialized")
            
            user = auth.create_user(
                email=email,
                password=password,
                display_name=display_name
            )
            return user
        except Exception as e:
            print(f"Create user error: {e}")
            return None
    
    def update_user(self, uid: str, **kwargs) -> Optional[auth.UserRecord]:
        """Update user properties"""
        try:
            if not self.is_initialized:
                raise Exception("Firebase not initialized")
            
            user = auth.update_user(uid, **kwargs)
            return user
        except Exception as e:
            print(f"Update user error: {e}")
            return None
    
    def delete_user(self, uid: str) -> bool:
        """Delete a user"""
        try:
            if not self.is_initialized:
                raise Exception("Firebase not initialized")
            
            auth.delete_user(uid)
            return True
        except Exception as e:
            print(f"Delete user error: {e}")
            return False
    
    def set_custom_claims(self, uid: str, claims: Dict[str, Any]) -> bool:
        """Set custom claims for a user"""
        try:
            if not self.is_initialized:
                raise Exception("Firebase not initialized")
            
            auth.set_custom_user_claims(uid, claims)
            return True
        except Exception as e:
            print(f"Set custom claims error: {e}")
            return False
    
    def list_users(self, limit: int = 1000) -> list:
        """List users"""
        try:
            if not self.is_initialized:
                raise Exception("Firebase not initialized")
            
            users = auth.list_users(limit=limit)
            return users.users
        except Exception as e:
            print(f"List users error: {e}")
            return []

# Initialize Firebase service
firebase_service = FirebaseService()
