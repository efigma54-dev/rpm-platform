#!/usr/bin/env python3
"""
Phone Authentication Testing Script
Tests phone authentication flow end-to-end
"""
import requests
import json
import time

class PhoneAuthTester:
    """Test phone authentication flow"""
    
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api/firebase/complete"
        self.verification_id = None
        self.test_phone = "+15555215554"
        self.test_code = "123456"
    
    def test_send_verification(self):
        """Test sending verification code"""
        print("📱 Testing: Send Verification Code")
        
        try:
            response = requests.post(
                f"{self.api_url}/phone-signin",
                json={"phone_number": self.test_phone},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.verification_id = data.get('message', '').split('ID: ')[-1] if 'ID:' in data.get('message', '') else None
                    print(f"✅ Verification code sent to {self.test_phone[:6]}******")
                    print(f"   Verification ID: {self.verification_id}")
                    return True
                else:
                    print(f"❌ Failed to send: {data.get('message')}")
                    return False
            else:
                print(f"❌ HTTP Error: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Send verification error: {e}")
            return False
    
    def test_verify_code(self):
        """Test verifying verification code"""
        if not self.verification_id:
            print("❌ No verification ID available. Run send verification first.")
            return False
        
        print("📱 Testing: Verify Verification Code")
        
        try:
            response = requests.post(
                f"{self.api_url}/phone-signin",
                json={
                    "phone_number": self.test_phone,
                    "verification_code": self.test_code,
                    "verification_id": self.verification_id
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    user_data = data.get('user', {})
                    print("✅ Phone verification successful!")
                    print(f"   User ID: {user_data.get('uid')}")
                    print(f"   Phone: {user_data.get('phone_number')}")
                    print(f"   Token: {data.get('token', 'N/A')[:20]}...")
                    return True
                else:
                    print(f"❌ Verification failed: {data.get('message')}")
                    return False
            else:
                print(f"❌ HTTP Error: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Verify code error: {e}")
            return False
    
    def test_phone_health(self):
        """Test phone authentication health"""
        print("🏥 Testing: Phone Auth Health")
        
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                phone_enabled = data.get('auth_providers', {}).get('phone', False)
                
                if phone_enabled:
                    print("✅ Phone authentication is enabled")
                    return True
                else:
                    print("❌ Phone authentication is disabled")
                    return False
            else:
                print(f"❌ Health check failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Health check error: {e}")
            return False
    
    def test_invalid_code(self):
        """Test with invalid verification code"""
        print("📱 Testing: Invalid Verification Code")
        
        try:
            response = requests.post(
                f"{self.api_url}/phone-signin",
                json={
                    "phone_number": self.test_phone,
                    "verification_code": "999999",
                    "verification_id": self.verification_id
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if not data.get('success'):
                    print("✅ Invalid code properly rejected")
                    return True
                else:
                    print("❌ Invalid code was accepted (security issue)")
                    return False
            else:
                print(f"❌ HTTP Error: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Invalid code test error: {e}")
            return False
    
    def test_rate_limiting(self):
        """Test rate limiting"""
        print("🚦 Testing: Rate Limiting")
        
        try:
            # Send multiple requests quickly
            responses = []
            for i in range(3):
                response = requests.post(
                    f"{self.api_url}/phone-signin",
                    json={"phone_number": self.test_phone},
                    timeout=10
                )
                responses.append(response.status_code)
                time.sleep(0.5)  # Small delay
            
            # Check if any requests were rate limited
            if any(status == 429 for status in responses):
                print("✅ Rate limiting is working")
                return True
            else:
                print("⚠️ Rate limiting may not be configured")
                return False
                
        except Exception as e:
            print(f"❌ Rate limiting test error: {e}")
            return False
    
    def run_all_tests(self):
        """Run all phone authentication tests"""
        print("📱 Phone Authentication Test Suite")
        print("=" * 50)
        
        tests = [
            ("Phone Auth Health", self.test_phone_health),
            ("Send Verification Code", self.test_send_verification),
            ("Verify Verification Code", self.test_verify_code),
            ("Invalid Code Rejection", self.test_invalid_code),
            ("Rate Limiting", self.test_rate_limiting)
        ]
        
        results = []
        for test_name, test_func in tests:
            print(f"\n🔍 {test_name}")
            result = test_func()
            results.append((test_name, result))
            time.sleep(1)  # Small delay between tests
        
        # Generate report
        self.generate_report(results)
    
    def generate_report(self, results):
        """Generate test report"""
        print("\n📊 Phone Authentication Test Report")
        print("=" * 40)
        
        passed = sum(1 for _, result in results if result)
        total = len(results)
        
        print(f"Tests Passed: {passed}/{total}")
        print(f"Success Rate: {passed/total*100:.1f}%")
        
        print("\n📋 Test Results:")
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"   {status} {test_name}")
        
        print("\n💡 Recommendations:")
        if passed == total:
            print("✅ All phone authentication tests passed!")
            print("📱 Ready for production deployment")
        else:
            print("⚠️ Some tests failed. Check configuration and logs.")
            print("🔧 Ensure Firebase phone auth is properly configured")
        
        print("\n📱 Next Steps:")
        print("1. Test with real phone numbers in production")
        print("2. Monitor SMS delivery rates")
        print("3. Set up phone number formatting validation")
        print("4. Configure international phone support")

def main():
    """Main function"""
    print("📱 RPM Platform Phone Authentication Testing")
    print("=" * 50)
    
    tester = PhoneAuthTester()
    tester.run_all_tests()
    
    return True

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
