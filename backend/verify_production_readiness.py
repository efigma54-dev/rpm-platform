"""
Production Deployment Readiness Verification Script
Comprehensive verification that the application is ready for production deployment
"""

import asyncio
import aiohttp
import json
import time
from datetime import datetime
from typing import Dict, List, Any
import subprocess
import sys

class ProductionVerifier:
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.verification_results = []
        self.session = None
        
    def log_verification(self, test_name: str, passed: bool, details: str = "", critical: bool = False):
        """Log verification result"""
        self.verification_results.append({
            "test": test_name,
            "passed": passed,
            "details": details,
            "critical": critical,
            "timestamp": datetime.utcnow().isoformat()
        })
        status = "✅ PASS" if passed else "❌ FAIL"
        critical_mark = "🔴" if critical and not passed else ""
        print(f"{status} {critical_mark} {test_name}: {details}")
    
    async def verify_health_endpoints(self):
        """Verify all health endpoints are working"""
        print("\n🏥 Verifying Health Endpoints...")
        
        health_endpoints = [
            "/health",
            "/api/monitoring/health",
            "/api/errors/health"
        ]
        
        async with aiohttp.ClientSession() as session:
            for endpoint in health_endpoints:
                try:
                    async with session.get(f"{self.base_url}{endpoint}") as response:
                        if response.status == 200:
                            data = await response.json()
                            if data.get("status") == "healthy":
                                self.log_verification(f"Health Check - {endpoint}", True, "Healthy status")
                            else:
                                self.log_verification(f"Health Check - {endpoint}", False, f"Status: {data.get('status')}")
                        else:
                            self.log_verification(f"Health Check - {endpoint}", False, f"Status code: {response.status}")
                except Exception as e:
                    self.log_verification(f"Health Check - {endpoint}", False, f"Connection failed: {str(e)[:50]}")
    
    async def verify_api_endpoints(self):
        """Verify API endpoints are accessible"""
        print("\n🔌 Verifying API Endpoints...")
        
        endpoints = [
            {"path": "/api/v1/patients", "method": "GET", "auth_required": True},
            {"path": "/api/v1/doctors", "method": "GET", "auth_required": True},
            {"path": "/api/v1/appointments", "method": "GET", "auth_required": True},
            {"path": "/api/v1/vitals", "method": "GET", "auth_required": True},
            {"path": "/api/monitoring/metrics", "method": "GET", "auth_required": False},
            {"path": "/api/monitoring/analytics", "method": "GET", "auth_required": False},
            {"path": "/api/errors/statistics", "method": "GET", "auth_required": False}
        ]
        
        async with aiohttp.ClientSession() as session:
            for endpoint in endpoints:
                try:
                    async with session.get(f"{self.base_url}{endpoint['path']}") as response:
                        if endpoint["auth_required"]:
                            # Should return 401 for protected endpoints
                            if response.status == 401:
                                self.log_verification(f"API Endpoint - {endpoint['path']}", True, "Authentication required (expected)")
                            else:
                                self.log_verification(f"API Endpoint - {endpoint['path']}", False, f"Unexpected status: {response.status}")
                        else:
                            # Should return 200 for public endpoints
                            if response.status == 200:
                                self.log_verification(f"API Endpoint - {endpoint['path']}", True, "Accessible")
                            else:
                                self.log_verification(f"API Endpoint - {endpoint['path']}", False, f"Status code: {response.status}")
                except Exception as e:
                    self.log_verification(f"API Endpoint - {endpoint['path']}", False, f"Connection failed: {str(e)[:50]}")
    
    def verify_environment_variables(self):
        """Verify production environment variables are set"""
        print("\n🔧 Verifying Environment Variables...")
        
        critical_env_vars = [
            "SUPABASE_URL",
            "SUPABASE_SERVICE_KEY",
            "FIREBASE_PROJECT_ID",
            "FIREBASE_RECAPTCHA_SITE_KEY",
            "FIREBASE_RECAPTCHA_SECRET_KEY",
            "APP_ENV",
            "SECRET_KEY"
        ]
        
        import os
        
        for var in critical_env_vars:
            value = os.getenv(var)
            if value:
                # Mask sensitive values
                display_value = value[:8] + "..." if len(value) > 8 else "***"
                self.log_verification(f"Environment Variable - {var}", True, f"Set: {display_value}")
            else:
                self.log_verification(f"Environment Variable - {var}", False, "Not set", critical=True)
    
    def verify_production_settings(self):
        """Verify production-specific settings"""
        print("\n🚀 Verifying Production Settings...")
        
        import os
        
        # Check if running in production mode
        app_env = os.getenv("APP_ENV", "development")
        if app_env == "production":
            self.log_verification("Production Mode", True, "APP_ENV=production")
        else:
            self.log_verification("Production Mode", False, f"APP_ENV={app_env}", critical=True)
        
        # Check debug mode
        debug_mode = os.getenv("DEBUG", "false").lower() == "true"
        if not debug_mode:
            self.log_verification("Debug Mode", True, "Debug disabled (production)")
        else:
            self.log_verification("Debug Mode", False, "Debug enabled (should be disabled in production)", critical=True)
        
        # Check allowed origins
        allowed_origins = os.getenv("ALLOWED_ORIGINS", "")
        if "localhost" not in allowed_origins and "127.0.0.1" not in allowed_origins:
            self.log_verification("Allowed Origins", True, "No localhost origins found")
        else:
            self.log_verification("Allowed Origins", False, "Localhost origins found (should be production domains)", critical=True)
    
    async def verify_firebase_configuration(self):
        """Verify Firebase configuration"""
        print("\n🔥 Verifying Firebase Configuration...")
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.base_url}/health") as response:
                    if response.status == 200:
                        data = await response.json()
                        services = data.get("services", {})
                        auth_providers = data.get("auth_providers", {})
                        
                        # Check Firebase status
                        firebase_status = services.get("authentication", "unknown")
                        if firebase_status in ["connected", "mock_mode"]:
                            self.log_verification("Firebase Connection", True, f"Status: {firebase_status}")
                        else:
                            self.log_verification("Firebase Connection", False, f"Status: {firebase_status}")
                        
                        # Check auth providers
                        phone_auth = auth_providers.get("phone", False)
                        google_auth = auth_providers.get("google", False)
                        
                        self.log_verification("Phone Authentication", phone_auth, f"Enabled: {phone_auth}")
                        self.log_verification("Google Authentication", google_auth, f"Enabled: {google_auth}")
                        
                        # Check reCAPTCHA
                        firebase_configured = services.get("firebase_configured", False)
                        self.log_verification("Firebase Configured", firebase_configured, f"Configured: {firebase_configured}")
                    else:
                        self.log_verification("Firebase Configuration", False, "Health check failed")
        except Exception as e:
            self.log_verification("Firebase Configuration", False, f"Verification failed: {str(e)[:50]}")
    
    def verify_database_connection(self):
        """Verify database connection"""
        print("\n🗄️  Verifying Database Connection...")
        
        try:
            # Try to import and test database connection
            import sys
            sys.path.append('.')
            from app.db import get_database
            
            db = get_database()
            if db:
                self.log_verification("Database Connection", True, "Connection established")
            else:
                self.log_verification("Database Connection", False, "Connection failed", critical=True)
        except Exception as e:
            self.log_verification("Database Connection", False, f"Connection error: {str(e)[:50]}", critical=True)
    
    async def verify_security_headers_async(self):
        """Verify security headers are configured"""
        print("\n🔒 Verifying Security Headers...")
        
        security_headers = [
            "X-Content-Type-Options",
            "X-Frame-Options", 
            "X-XSS-Protection",
            "Strict-Transport-Security"
        ]
        
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(f"{self.base_url}/") as response:
                    headers = response.headers
                    
                    for header in security_headers:
                        if header in headers:
                            self.log_verification(f"Security Header - {header}", True, f"Value: {headers[header]}")
                        else:
                            self.log_verification(f"Security Header - {header}", False, "Missing")
            except Exception as e:
                self.log_verification("Security Headers", False, f"Check failed: {str(e)[:50]}")
    
    def verify_ssl_configuration(self):
        """Verify SSL configuration for production"""
        print("\n🔐 Verifying SSL Configuration...")
        
        if "https://" in self.base_url:
            self.log_verification("SSL Configuration", True, "HTTPS enabled")
        else:
            self.log_verification("SSL Configuration", False, "HTTP only (HTTPS required for production)", critical=True)
    
    async def verify_monitoring_systems(self):
        """Verify monitoring systems are working"""
        print("\n📊 Verifying Monitoring Systems...")
        
        monitoring_endpoints = [
            "/api/monitoring/metrics",
            "/api/monitoring/analytics",
            "/api/errors/statistics"
        ]
        
        async with aiohttp.ClientSession() as session:
            for endpoint in monitoring_endpoints:
                try:
                    async with session.get(f"{self.base_url}{endpoint}") as response:
                        if response.status == 200:
                            self.log_verification(f"Monitoring - {endpoint}", True, "Accessible")
                        else:
                            self.log_verification(f"Monitoring - {endpoint}", False, f"Status: {response.status}")
                except Exception as e:
                    self.log_verification(f"Monitoring - {endpoint}", False, f"Failed: {str(e)[:50]}")
    
    def verify_dependencies(self):
        """Verify all required dependencies are installed"""
        print("\n📦 Verifying Dependencies...")
        
        required_packages = [
            "fastapi",
            "uvicorn",
            "firebase-admin",
            "supabase",
            "psutil",
            "pydantic",
            "python-multipart"
        ]
        
        for package in required_packages:
            try:
                __import__(package.replace("-", "_"))
                self.log_verification(f"Dependency - {package}", True, "Installed")
            except ImportError:
                self.log_verification(f"Dependency - {package}", False, "Not installed", critical=True)
    
    async def run_comprehensive_verification(self):
        """Run all verification checks"""
        print("🚀 Starting Production Deployment Readiness Verification")
        print(f"Target: {self.base_url}")
        print("=" * 70)
        
        # Run all verification checks
        await self.verify_health_endpoints()
        await self.verify_api_endpoints()
        self.verify_environment_variables()
        self.verify_production_settings()
        await self.verify_firebase_configuration()
        self.verify_database_connection()
        await self.verify_security_headers_async()
        self.verify_ssl_configuration()
        await self.verify_monitoring_systems()
        self.verify_dependencies()
        
        # Generate summary
        print("\n" + "=" * 70)
        print("📊 Production Readiness Summary")
        print("=" * 70)
        
        total_tests = len(self.verification_results)
        passed_tests = sum(1 for r in self.verification_results if r["passed"])
        failed_tests = total_tests - passed_tests
        critical_failures = sum(1 for r in self.verification_results if not r["passed"] and r.get("critical", False))
        
        print(f"Total Checks: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {failed_tests}")
        print(f"Critical Failures: {critical_failures}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        # Determine readiness
        if critical_failures > 0:
            print(f"\n🔴 NOT READY FOR PRODUCTION")
            print(f"❌ {critical_failures} critical failures must be resolved")
            readiness = "NOT_READY"
        elif failed_tests > 0:
            print(f"\n🟡 CONDITIONALLY READY FOR PRODUCTION")
            print(f"⚠️  {failed_tests} non-critical issues found")
            readiness = "CONDITIONALLY_READY"
        else:
            print(f"\n🟢 READY FOR PRODUCTION")
            print(f"✅ All checks passed")
            readiness = "READY"
        
        # Show failed tests
        if failed_tests > 0:
            print(f"\n❌ Failed Checks:")
            for result in self.verification_results:
                if not result["passed"]:
                    critical_mark = "🔴" if result.get("critical") else "🟡"
                    print(f"  {critical_mark} {result['test']}: {result['details']}")
        
        # Save results
        verification_report = {
            "timestamp": datetime.utcnow().isoformat(),
            "target_url": self.base_url,
            "readiness_status": readiness,
            "summary": {
                "total_checks": total_tests,
                "passed": passed_tests,
                "failed": failed_tests,
                "critical_failures": critical_failures,
                "success_rate": (passed_tests/total_tests)*100
            },
            "results": self.verification_results
        }
        
        with open("production_readiness_report.json", "w") as f:
            json.dump(verification_report, f, indent=2)
        
        print(f"\n📄 Detailed report saved to: production_readiness_report.json")
        
        return verification_report

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Verify production deployment readiness")
    parser.add_argument("--url", default="http://localhost:8000", help="Base URL to verify")
    args = parser.parse_args()
    
    verifier = ProductionVerifier(args.url)
    report = asyncio.run(verifier.run_comprehensive_verification())
    
    # Exit with appropriate code
    if report["readiness_status"] == "READY":
        sys.exit(0)
    elif report["readiness_status"] == "CONDITIONALLY_READY":
        sys.exit(1)
    else:
        sys.exit(2)
