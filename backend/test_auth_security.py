#!/usr/bin/env python3
"""
Firebase Authentication Security Test Script
Tests the authentication middleware and token verification
"""

import requests
import json
import time
from typing import Dict, Any

class AuthSecurityTester:
    """Test Firebase authentication security implementation"""
    
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.session = requests.Session()
        
    def test_health_endpoint(self) -> Dict[str, Any]:
        """Test health endpoint (should work without auth)"""
        try:
            response = self.session.get(f"{self.base_url}/health")
            return {
                "test": "health_endpoint",
                "status": response.status_code,
                "success": response.status_code == 200,
                "data": response.json() if response.status_code == 200 else None,
                "error": response.text if response.status_code != 200 else None
            }
        except Exception as e:
            return {
                "test": "health_endpoint",
                "status": "error",
                "success": False,
                "error": str(e)
            }
    
    def test_protected_endpoint_no_token(self) -> Dict[str, Any]:
        """Test protected endpoint without token (should fail)"""
        try:
            response = self.session.get(f"{self.base_url}/api/patients")
            return {
                "test": "protected_endpoint_no_token",
                "status": response.status_code,
                "success": response.status_code == 401,  # Should be unauthorized
                "data": response.json() if response.status_code != 401 else None,
                "error": response.text if response.status_code != 401 else None
            }
        except Exception as e:
            return {
                "test": "protected_endpoint_no_token",
                "status": "error",
                "success": False,
                "error": str(e)
            }
    
    def test_protected_endpoint_invalid_token(self) -> Dict[str, Any]:
        """Test protected endpoint with invalid token (should fail)"""
        try:
            headers = {"Authorization": "Bearer invalid_token_12345"}
            response = self.session.get(f"{self.base_url}/api/patients", headers=headers)
            return {
                "test": "protected_endpoint_invalid_token",
                "status": response.status_code,
                "success": response.status_code == 401,  # Should be unauthorized
                "data": response.json() if response.status_code != 401 else None,
                "error": response.text if response.status_code != 401 else None
            }
        except Exception as e:
            return {
                "test": "protected_endpoint_invalid_token",
                "status": "error",
                "success": False,
                "error": str(e)
            }
    
    def test_protected_endpoint_malformed_token(self) -> Dict[str, Any]:
        """Test protected endpoint with malformed token (should fail)"""
        try:
            headers = {"Authorization": "InvalidFormat token123"}
            response = self.session.get(f"{self.base_url}/api/patients", headers=headers)
            return {
                "test": "protected_endpoint_malformed_token",
                "status": response.status_code,
                "success": response.status_code == 401,  # Should be unauthorized
                "data": response.json() if response.status_code != 401 else None,
                "error": response.text if response.status_code != 401 else None
            }
        except Exception as e:
            return {
                "test": "protected_endpoint_malformed_token",
                "status": "error",
                "success": False,
                "error": str(e)
            }
    
    def test_firebase_config_endpoint(self) -> Dict[str, Any]:
        """Test Firebase config endpoint (should work without auth)"""
        try:
            response = self.session.get(f"{self.base_url}/api/firebase/complete/config")
            return {
                "test": "firebase_config_endpoint",
                "status": response.status_code,
                "success": response.status_code == 200,
                "data": response.json() if response.status_code == 200 else None,
                "error": response.text if response.status_code != 200 else None
            }
        except Exception as e:
            return {
                "test": "firebase_config_endpoint",
                "status": "error",
                "success": False,
                "error": str(e)
            }
    
    def test_token_verification_endpoint(self) -> Dict[str, Any]:
        """Test token verification endpoint with invalid token (should fail)"""
        try:
            payload = {"id_token": "invalid_token_12345"}
            response = self.session.post(
                f"{self.base_url}/api/firebase/complete/verify-token",
                json=payload
            )
            return {
                "test": "token_verification_endpoint",
                "status": response.status_code,
                "success": response.status_code == 401,  # Should be unauthorized
                "data": response.json() if response.status_code != 401 else None,
                "error": response.text if response.status_code != 401 else None
            }
        except Exception as e:
            return {
                "test": "token_verification_endpoint",
                "status": "error",
                "success": False,
                "error": str(e)
            }
    
    def test_root_endpoint(self) -> Dict[str, Any]:
        """Test root endpoint (should work without auth)"""
        try:
            response = self.session.get(f"{self.base_url}/")
            return {
                "test": "root_endpoint",
                "status": response.status_code,
                "success": response.status_code == 200,
                "data": response.json() if response.status_code == 200 else None,
                "error": response.text if response.status_code != 200 else None
            }
        except Exception as e:
            return {
                "test": "root_endpoint",
                "status": "error",
                "success": False,
                "error": str(e)
            }
    
    def run_all_tests(self) -> Dict[str, Any]:
        """Run all authentication security tests"""
        print("🔐 Running Firebase Authentication Security Tests")
        print("=" * 60)
        
        tests = [
            self.test_health_endpoint,
            self.test_root_endpoint,
            self.test_firebase_config_endpoint,
            self.test_protected_endpoint_no_token,
            self.test_protected_endpoint_invalid_token,
            self.test_protected_endpoint_malformed_token,
            self.test_token_verification_endpoint,
        ]
        
        results = []
        passed = 0
        failed = 0
        
        for test_func in tests:
            print(f"🧪 Running {test_func.__name__}...")
            result = test_func()
            results.append(result)
            
            if result["success"]:
                print(f"✅ {test_func.__name__}: PASSED")
                passed += 1
            else:
                print(f"❌ {test_func.__name__}: FAILED")
                print(f"   Status: {result.get('status', 'unknown')}")
                print(f"   Error: {result.get('error', 'No error details')}")
                failed += 1
            print()
        
        # Summary
        print("=" * 60)
        print(f"📊 Test Summary: {passed} passed, {failed} failed")
        print(f"🎯 Success Rate: {(passed / len(tests)) * 100:.1f}%")
        
        if failed == 0:
            print("🎉 All authentication security tests PASSED!")
            print("🛡️ Your API endpoints are properly secured!")
        else:
            print("⚠️  Some tests failed. Check your authentication implementation.")
        
        return {
            "total_tests": len(tests),
            "passed": passed,
            "failed": failed,
            "success_rate": (passed / len(tests)) * 100,
            "results": results
        }
    
    def generate_report(self, results: Dict[str, Any]) -> str:
        """Generate a detailed security test report"""
        report = []
        report.append("# 🔐 Firebase Authentication Security Test Report")
        report.append("")
        report.append(f"**Test Date:** {time.strftime('%Y-%m-%d %H:%M:%S')}")
        report.append(f"**Base URL:** {self.base_url}")
        report.append("")
        report.append("## 📊 Test Results Summary")
        report.append("")
        report.append(f"- **Total Tests:** {results['total_tests']}")
        report.append(f"- **Passed:** {results['passed']}")
        report.append(f"- **Failed:** {results['failed']}")
        report.append(f"- **Success Rate:** {results['success_rate']:.1f}%")
        report.append("")
        
        report.append("## 🧪 Detailed Test Results")
        report.append("")
        
        for result in results["results"]:
            test_name = result["test"].replace("_", " ").title()
            status = "✅ PASSED" if result["success"] else "❌ FAILED"
            
            report.append(f"### {test_name}")
            report.append(f"**Status:** {status}")
            report.append(f"**HTTP Status:** {result.get('status', 'N/A')}")
            
            if result.get("error"):
                report.append(f"**Error:** `{result['error']}`")
            
            if result.get("data"):
                report.append(f"**Response Data:**")
                report.append("```json")
                report.append(json.dumps(result["data"], indent=2))
                report.append("```")
            
            report.append("")
        
        report.append("## 🔒 Security Assessment")
        report.append("")
        
        if results["failed"] == 0:
            report.append("🎉 **SECURITY STATUS: SECURE**")
            report.append("")
            report.append("All authentication security tests passed. Your API endpoints are properly protected with:")
            report.append("- ✅ Firebase token verification enforced")
            report.append("- ✅ Protected endpoints require authentication")
            report.append("- ✅ Invalid tokens are rejected")
            report.append("- ✅ Malformed tokens are rejected")
            report.append("- ✅ Public endpoints remain accessible")
        else:
            report.append("⚠️ **SECURITY STATUS: VULNERABLE**")
            report.append("")
            report.append("Some security tests failed. Please review:")
            report.append("- ❌ Authentication middleware may not be properly applied")
            report.append("- ❌ Firebase token verification may have issues")
            report.append("- ❌ Endpoint protection may be incomplete")
        
        return "\n".join(report)

if __name__ == "__main__":
    # Run the security tests
    tester = AuthSecurityTester()
    results = tester.run_all_tests()
    
    # Generate and save report
    report = tester.generate_report(results)
    
    with open("auth_security_test_report.md", "w") as f:
        f.write(report)
    
    print(f"📄 Detailed report saved to: auth_security_test_report.md")
