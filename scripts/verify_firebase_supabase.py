#!/usr/bin/env python3
"""
Firebase + Supabase Integration Verification Script
Verifies all aspects of Firebase and Supabase integration
"""
import os
import sys
import json
import requests
from datetime import datetime
from typing import Dict, Any, List

class IntegrationVerifier:
    """Verify Firebase + Supabase integration"""
    
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.verification_results = []
        self.start_time = datetime.now()
    
    def log_verification(self, test_name: str, success: bool, details: str = ""):
        """Log verification result"""
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.verification_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   {details}")
    
    def verify_firebase_authentication(self) -> bool:
        """Verify Firebase authentication setup"""
        try:
            response = requests.get(f"{self.base_url}/api/firebase/complete/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                firebase_initialized = data.get('firebase_initialized', False)
                auth_enabled = data.get('auth_enabled', False)
                
                success = firebase_initialized and auth_enabled
                details = f"Firebase: {'✅' if firebase_initialized else '❌'}, Auth: {'✅' if auth_enabled else '❌'}"
                
                self.log_verification("Firebase Authentication", success, details)
                return success
            else:
                self.log_verification("Firebase Authentication", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_verification("Firebase Authentication", False, str(e))
            return False
    
    def verify_supabase_database(self) -> bool:
        """Verify Supabase database connection"""
        try:
            response = requests.get(f"{self.base_url}/api/supabase/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                supabase_connected = data.get('supabase_connected', False)
                tables_exist = data.get('tables_exist', False)
                
                success = supabase_connected and tables_exist
                details = f"Supabase: {'✅' if supabase_connected else '❌'}, Tables: {'✅' if tables_exist else '❌'}"
                
                self.log_verification("Supabase Database", success, details)
                return success
            else:
                self.log_verification("Supabase Database", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_verification("Supabase Database", False, str(e))
            return False
    
    def verify_google_oauth(self) -> bool:
        """Verify Google OAuth configuration"""
        try:
            response = requests.get(f"{self.base_url}/api/auth/google/config", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                oauth_enabled = data.get('oauth_enabled', False)
                client_id_set = data.get('client_id_set', False)
                
                success = oauth_enabled and client_id_set
                details = f"OAuth: {'✅' if oauth_enabled else '❌'}, Client ID: {'✅' if client_id_set else '❌'}"
                
                self.log_verification("Google OAuth", success, details)
                return success
            else:
                self.log_verification("Google OAuth", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_verification("Google OAuth", False, str(e))
            return False
    
    def verify_phone_authentication(self) -> bool:
        """Verify phone authentication setup"""
        try:
            response = requests.get(f"{self.base_url}/api/auth/phone/config", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                phone_auth_enabled = data.get('phone_auth_enabled', False)
                recaptcha_configured = data.get('recaptcha_configured', False)
                
                success = phone_auth_enabled and recaptcha_configured
                details = f"Phone Auth: {'✅' if phone_auth_enabled else '❌'}, reCAPTCHA: {'✅' if recaptcha_configured else '❌'}"
                
                self.log_verification("Phone Authentication", success, details)
                return success
            else:
                self.log_verification("Phone Authentication", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_verification("Phone Authentication", False, str(e))
            return False
    
    def verify_token_verification(self) -> bool:
        """Verify Firebase token verification"""
        try:
            # Test with a mock token
            test_token = "mock_firebase_token_for_testing"
            
            response = requests.post(
                f"{self.base_url}/api/auth/verify-token",
                json={"token": test_token},
                timeout=10
            )
            
            # Should return 401 (invalid token) but endpoint should exist
            success = response.status_code == 401
            details = f"Token verification endpoint: {'✅' if success else '❌'}"
            
            self.log_verification("Token Verification", success, details)
            return success
            
        except Exception as e:
            self.log_verification("Token Verification", False, str(e))
            return False
    
    def verify_user_sync(self) -> bool:
        """Verify Firebase user sync to Supabase"""
        try:
            response = requests.get(f"{self.base_url}/api/auth/sync/status", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                sync_enabled = data.get('sync_enabled', False)
                last_sync = data.get('last_sync', None)
                
                success = sync_enabled
                details = f"Sync: {'✅' if sync_enabled else '❌'}, Last sync: {last_sync or 'Never'}"
                
                self.log_verification("User Sync", success, details)
                return success
            else:
                self.log_verification("User Sync", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_verification("User Sync", False, str(e))
            return False
    
    def verify_security_configuration(self) -> bool:
        """Verify security configuration"""
        try:
            response = requests.get(f"{self.base_url}/api/security/config", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                cors_configured = data.get('cors_configured', False)
                rate_limiting = data.get('rate_limiting', False)
                security_headers = data.get('security_headers', False)
                
                security_score = sum([cors_configured, rate_limiting, security_headers])
                success = security_score >= 2  # At least 2 security measures
                
                details = f"CORS: {'✅' if cors_configured else '❌'}, Rate Limiting: {'✅' if rate_limiting else '❌'}, Headers: {'✅' if security_headers else '❌'}"
                
                self.log_verification("Security Configuration", success, details)
                return success
            else:
                self.log_verification("Security Configuration", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_verification("Security Configuration", False, str(e))
            return False
    
    def verify_environment_variables(self) -> bool:
        """Verify environment variables are properly set"""
        try:
            response = requests.get(f"{self.base_url}/api/config/environment", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                firebase_vars = data.get('firebase_vars', {})
                supabase_vars = data.get('supabase_vars', {})
                
                # Check critical variables
                critical_firebase = ['project_id', 'client_email']
                critical_supabase = ['url', 'service_key']
                
                firebase_ok = all(key in firebase_vars for key in critical_firebase)
                supabase_ok = all(key in supabase_vars for key in critical_supabase)
                
                success = firebase_ok and supabase_ok
                details = f"Firebase: {'✅' if firebase_ok else '❌'}, Supabase: {'✅' if supabase_ok else '❌'}"
                
                self.log_verification("Environment Variables", success, details)
                return success
            else:
                self.log_verification("Environment Variables", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_verification("Environment Variables", False, str(e))
            return False
    
    def run_all_verifications(self) -> Dict[str, Any]:
        """Run all integration verifications"""
        print(f"🔥 Firebase + Supabase Integration Verification")
        print(f"📊 Target: {self.base_url}")
        print(f"⏰ Started: {self.start_time.strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 60)
        
        # Run all verifications
        verifications = [
            self.verify_firebase_authentication,
            self.verify_supabase_database,
            self.verify_google_oauth,
            self.verify_phone_authentication,
            self.verify_token_verification,
            self.verify_user_sync,
            self.verify_security_configuration,
            self.verify_environment_variables
        ]
        
        passed = 0
        for verification in verifications:
            if verification():
                passed += 1
        
        # Calculate results
        total_verifications = len(verifications)
        success_rate = (passed / total_verifications) * 100
        end_time = datetime.now()
        duration = (end_time - self.start_time).total_seconds()
        
        # Generate report
        report = {
            'total_verifications': total_verifications,
            'passed': passed,
            'failed': total_verifications - passed,
            'success_rate': success_rate,
            'duration': duration,
            'start_time': self.start_time.isoformat(),
            'end_time': end_time.isoformat(),
            'results': self.verification_results
        }
        
        # Print summary
        print("=" * 60)
        print(f"📊 Verification Results Summary")
        print(f"✅ Passed: {passed}/{total_verifications} ({success_rate:.1f}%)")
        print(f"❌ Failed: {total_verifications - passed}/{total_verifications} ({100-success_rate:.1f}%)")
        print(f"⏱️ Duration: {duration:.1f} seconds")
        print(f"🎯 Overall: {'READY' if success_rate >= 80 else 'NEEDS CONFIGURATION'}")
        
        return report
    
    def save_report(self, report: Dict[str, Any], filename: str = None):
        """Save verification report to file"""
        if filename is None:
            filename = f"integration_verification_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        with open(filename, 'w') as f:
            json.dump(report, f, indent=2)
        
        print(f"📄 Report saved to: {filename}")

def main():
    """Main function"""
    if len(sys.argv) < 2:
        print("Usage: python verify_firebase_supabase.py <base_url>")
        print("Example: python verify_firebase_supabase.py https://yourdomain.com")
        return False
    
    base_url = sys.argv[1]
    
    verifier = IntegrationVerifier(base_url)
    report = verifier.run_all_verifications()
    
    # Save report
    verifier.save_report(report)
    
    # Return success if 80% or more verifications passed
    return report['success_rate'] >= 80

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
