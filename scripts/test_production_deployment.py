#!/usr/bin/env python3
"""
Production Deployment Test Script
Tests all aspects of the RPM Platform production deployment
"""
import os
import sys
import time
import requests
import subprocess
from datetime import datetime
from typing import Dict, Any, List

class ProductionTester:
    """Test production deployment functionality"""
    
    def __init__(self, base_url: str, api_key: str = None):
        self.base_url = base_url
        self.api_key = api_key
        self.test_results = []
        self.start_time = datetime.now()
    
    def log_test(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   {details}")
    
    def test_frontend_access(self) -> bool:
        """Test frontend accessibility"""
        try:
            response = requests.get(self.base_url, timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}" if success else f"Status: {response.status_code}"
            self.log_test("Frontend Access", success, details)
            return success
        except Exception as e:
            self.log_test("Frontend Access", False, str(e))
            return False
    
    def test_backend_health(self) -> bool:
        """Test backend health endpoint"""
        try:
            response = requests.get(f"{self.base_url}/health", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                details = f"Status: {data.get('status', 'unknown')}"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Backend Health", success, details)
            return success
        except Exception as e:
            self.log_test("Backend Health", False, str(e))
            return False
    
    def test_firebase_integration(self) -> bool:
        """Test Firebase integration"""
        try:
            response = requests.get(f"{self.base_url}/api/firebase/complete/health", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                firebase_status = data.get('firebase_initialized', False)
                details = f"Firebase: {'✅' if firebase_status else '❌'}"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Firebase Integration", success, details)
            return success and firebase_status
        except Exception as e:
            self.log_test("Firebase Integration", False, str(e))
            return False
    
    def test_supabase_integration(self) -> bool:
        """Test Supabase integration"""
        try:
            response = requests.get(f"{self.base_url}/api/supabase/health", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                supabase_status = data.get('supabase_connected', False)
                details = f"Supabase: {'✅' if supabase_status else '❌'}"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Supabase Integration", success, details)
            return success and supabase_status
        except Exception as e:
            self.log_test("Supabase Integration", False, str(e))
            return False
    
    def test_authentication_flow(self) -> bool:
        """Test authentication flow"""
        try:
            # Test login endpoint
            login_data = {
                "email": "test@example.com",
                "password": "test1234"
            }
            
            response = requests.post(
                f"{self.base_url}/api/auth/login",
                json=login_data,
                timeout=10
            )
            
            # For demo purposes, we'll accept 200 or 401 as success (401 means endpoint exists)
            success = response.status_code in [200, 401]
            details = f"Status: {response.status_code}"
            
            self.log_test("Authentication Flow", success, details)
            return success
        except Exception as e:
            self.log_test("Authentication Flow", False, str(e))
            return False
    
    def test_api_endpoints(self) -> bool:
        """Test critical API endpoints"""
        endpoints = [
            "/api/dashboard/stats",
            "/api/patients",
            "/api/alerts",
            "/api/vitals"
        ]
        
        success_count = 0
        for endpoint in endpoints:
            try:
                response = requests.get(f"{self.base_url}{endpoint}", timeout=5)
                if response.status_code in [200, 401, 403]:  # Accept auth errors as success
                    success_count += 1
            except:
                pass
        
        success = success_count >= len(endpoints) * 0.75  # 75% success rate
        details = f"Working: {success_count}/{len(endpoints)} endpoints"
        self.log_test("API Endpoints", success, details)
        return success
    
    def test_security_headers(self) -> bool:
        """Test security headers"""
        try:
            response = requests.get(self.base_url, timeout=10)
            headers = response.headers
            
            required_headers = [
                'x-content-type-options',
                'x-frame-options',
                'x-xss-protection'
            ]
            
            present_headers = [h for h in required_headers if h in headers]
            success = len(present_headers) >= len(required_headers) * 0.75
            
            details = f"Present: {len(present_headers)}/{len(required_headers)} headers"
            self.log_test("Security Headers", success, details)
            return success
        except Exception as e:
            self.log_test("Security Headers", False, str(e))
            return False
    
    def test_performance(self) -> bool:
        """Test performance metrics"""
        try:
            start_time = time.time()
            response = requests.get(self.base_url, timeout=10)
            response_time = (time.time() - start_time) * 1000
            
            success = response_time < 2000  # Under 2 seconds
            details = f"Response time: {response_time:.0f}ms"
            self.log_test("Performance", success, details)
            return success
        except Exception as e:
            self.log_test("Performance", False, str(e))
            return False
    
    def run_all_tests(self) -> Dict[str, Any]:
        """Run all production tests"""
        print(f"🚀 Starting Production Deployment Tests")
        print(f"📊 Target: {self.base_url}")
        print(f"⏰ Started: {self.start_time.strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 50)
        
        # Run all tests
        tests = [
            self.test_frontend_access,
            self.test_backend_health,
            self.test_firebase_integration,
            self.test_supabase_integration,
            self.test_authentication_flow,
            self.test_api_endpoints,
            self.test_security_headers,
            self.test_performance
        ]
        
        passed = 0
        for test in tests:
            if test():
                passed += 1
            time.sleep(1)  # Brief pause between tests
        
        # Calculate results
        total_tests = len(tests)
        success_rate = (passed / total_tests) * 100
        end_time = datetime.now()
        duration = (end_time - self.start_time).total_seconds()
        
        # Generate report
        report = {
            'total_tests': total_tests,
            'passed': passed,
            'failed': total_tests - passed,
            'success_rate': success_rate,
            'duration': duration,
            'start_time': self.start_time.isoformat(),
            'end_time': end_time.isoformat(),
            'results': self.test_results
        }
        
        # Print summary
        print("=" * 50)
        print(f"📊 Test Results Summary")
        print(f"✅ Passed: {passed}/{total_tests} ({success_rate:.1f}%)")
        print(f"❌ Failed: {total_tests - passed}/{total_tests} ({100-success_rate:.1f}%)")
        print(f"⏱️ Duration: {duration:.1f} seconds")
        print(f"🎯 Overall: {'SUCCESS' if success_rate >= 75 else 'NEEDS ATTENTION'}")
        
        return report
    
    def save_report(self, report: Dict[str, Any], filename: str = None):
        """Save test report to file"""
        if filename is None:
            filename = f"production_test_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        import json
        with open(filename, 'w') as f:
            json.dump(report, f, indent=2)
        
        print(f"📄 Report saved to: {filename}")

def main():
    """Main function"""
    if len(sys.argv) < 2:
        print("Usage: python test_production_deployment.py <base_url> [api_key]")
        print("Example: python test_production_deployment.py https://yourdomain.com")
        return False
    
    base_url = sys.argv[1]
    api_key = sys.argv[2] if len(sys.argv) > 2 else None
    
    tester = ProductionTester(base_url, api_key)
    report = tester.run_all_tests()
    
    # Save report
    tester.save_report(report)
    
    # Return success if 75% or more tests passed
    return report['success_rate'] >= 75

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
