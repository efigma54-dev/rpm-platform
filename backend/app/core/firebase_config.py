"""
Firebase Configuration Manager
Handles Firebase service account configuration and validation
"""
import os
import json
from typing import Dict, Any, Optional
from google.oauth2 import service_account
try:
    from app.core.security import SecurityManager
except ImportError:
    # Fallback if SecurityManager is not available
    class SecurityManager:
        @staticmethod
        def mask_sensitive_data(data: str, visible_chars: int = 4) -> str:
            if not data or len(data) <= visible_chars * 2:
                return "*" * len(data)
            return data[:visible_chars] + "*" * (len(data) - visible_chars * 2) + data[-visible_chars:]

class FirebaseConfigManager:
    """Manages Firebase configuration and service account setup"""
    
    def __init__(self):
        self.security_manager = SecurityManager()
        self._validate_config()
    
    def _validate_config(self):
        """Validate Firebase configuration on initialization"""
        # For development mode, allow mock configuration
        project_id = os.getenv("FIREBASE_PROJECT_ID")
        private_key = os.getenv("FIREBASE_PRIVATE_KEY", "")
        client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
        
        # Check if we have real Firebase credentials or should use mock mode
        if not project_id or not private_key or not client_email:
            print("Firebase: Development mode - using mock configuration")
            self.is_configured = False
        elif "Your-Private-Key-Here" in private_key or "DemoPrivateKey" in private_key:
            print("Firebase: Development mode - using mock configuration")
            self.is_configured = False
        else:
            print("Firebase configuration validated")
            self.is_configured = True
    
    def get_service_account_credentials(self) -> Optional[Dict[str, Any]]:
        """Get Firebase service account credentials from environment"""
        if not self.is_configured:
            return None
        
        credentials = {
            "type": "service_account",
            "project_id": os.getenv("FIREBASE_PROJECT_ID"),
            "private_key_id": os.getenv("FIREBASE_PRIVATE_KEY_ID", ""),
            "private_key": os.getenv("FIREBASE_PRIVATE_KEY", "").replace("\\n", "\n"),
            "client_email": os.getenv("FIREBASE_CLIENT_EMAIL"),
            "client_id": os.getenv("FIREBASE_CLIENT_ID", ""),
            "auth_uri": os.getenv("FIREBASE_AUTH_URI", "https://accounts.google.com/o/oauth2/auth"),
            "token_uri": os.getenv("FIREBASE_TOKEN_URI", "https://oauth2.googleapis.com/token"),
            "auth_provider_x509_cert_url": os.getenv("FIREBASE_AUTH_PROVIDER_X509_CERT_URL", "https://www.googleapis.com/oauth2/v1/certs"),
            "client_x509_cert_url": os.getenv("FIREBASE_CLIENT_X509_CERT_URL", "")
        }
        
        return credentials
    
    def get_firebase_config_for_frontend(self) -> Dict[str, str]:
        """Get Firebase configuration for frontend use"""
        return {
            "apiKey": os.getenv("VITE_FIREBASE_API_KEY", ""),
            "authDomain": os.getenv("VITE_FIREBASE_AUTH_DOMAIN", ""),
            "projectId": os.getenv("VITE_FIREBASE_PROJECT_ID", ""),
            "storageBucket": os.getenv("VITE_FIREBASE_STORAGE_BUCKET", ""),
            "messagingSenderId": os.getenv("VITE_FIREBASE_MESSAGING_SENDER_ID", ""),
            "appId": os.getenv("VITE_FIREBASE_APP_ID", ""),
            "measurementId": os.getenv("VITE_FIREBASE_MEASUREMENT_ID", "")
        }
    
    def get_google_oauth_config(self) -> Dict[str, str]:
        """Get Google OAuth configuration"""
        return {
            "clientId": os.getenv("VITE_FIREBASE_GOOGLE_CLIENT_ID", ""),
            "clientSecret": os.getenv("FIREBASE_GOOGLE_CLIENT_SECRET", ""),
            "enabled": os.getenv("FIREBASE_PHONE_AUTH_ENABLED", "false").lower() == "true"
        }
    
    def get_phone_auth_config(self) -> Dict[str, Any]:
        """Get phone authentication configuration"""
        return {
            "enabled": os.getenv("FIREBASE_PHONE_AUTH_ENABLED", "false").lower() == "true",
            "recaptchaSiteKey": os.getenv("VITE_FIREBASE_RECAPTCHA_SITE_KEY", ""),
            "recaptchaSecretKey": os.getenv("FIREBASE_RECAPTCHA_SECRET_KEY", ""),
            "testPhoneNumbers": {
                "+15555215554": "123456",
                "+15555215555": "654321"
            }
        }
    
    def validate_service_account_key(self, key_content: str) -> bool:
        """Validate service account key format"""
        try:
            if not key_content:
                return False
            
            # Check if it's a JSON string
            if key_content.startswith('{'):
                credentials = json.loads(key_content)
                required_fields = ['type', 'project_id', 'private_key', 'client_email']
                return all(field in credentials for field in required_fields)
            
            # Check if it's a private key string
            elif '-----BEGIN PRIVATE KEY-----' in key_content:
                return '-----END PRIVATE KEY-----' in key_content
            
            return False
        except json.JSONDecodeError:
            return False
    
    def mask_sensitive_config(self) -> Dict[str, Any]:
        """Return masked configuration for logging"""
        return {
            "project_id": os.getenv("FIREBASE_PROJECT_ID", ""),
            "client_email": os.getenv("FIREBASE_CLIENT_EMAIL", ""),
            "private_key_masked": self.security_manager.mask_sensitive_data(
                os.getenv("FIREBASE_PRIVATE_KEY", ""), 20
            ),
            "google_client_id_masked": self.security_manager.mask_sensitive_data(
                os.getenv("VITE_FIREBASE_GOOGLE_CLIENT_ID", ""), 10
            ),
            "recaptcha_configured": bool(os.getenv("VITE_FIREBASE_RECAPTCHA_SITE_KEY")),
            "phone_auth_enabled": os.getenv("FIREBASE_PHONE_AUTH_ENABLED", "false").lower() == "true"
        }

# Initialize Firebase configuration manager
firebase_config_manager = FirebaseConfigManager()
