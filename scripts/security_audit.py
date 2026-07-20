#!/usr/bin/env python3
"""
RPM Platform Security Audit Script
Comprehensive security testing and vulnerability assessment
"""
import sys
import os
import subprocess
import requests
import time
import json
import hashlib
import secrets
from typing import Dict, List, Any
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / "backend"))

class SecurityAuditor:
    """Comprehensive security auditor for RPM Platform"""
    
    def __init__(self):
        self.results = {
            "timestamp": time.time(),
            "vulnerabilities": [],
            "security_score": 0,
            "recommendations": [],
            "tests_passed": 0,
            "tests_failed": 0
        }
        
    def log_test(self, test_name: str, passed: bool, details: str = "", severity: str = "medium"):
        """Log test results"""
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        
        if not passed:
            self.results["vulnerabilities"].append({
                "test": test_name,
                "details": details,
                "severity": severity
            })
            self.results["tests_failed"] += 1
        else:
            self.results["tests_passed"] += 1
    
    def test_environment_security(self):
        """Test environment variable security"""
        print("\n🔍 Testing Environment Security...")
        
        # Check for exposed credentials
        env_files = [
            "backend/env",
            "backend/.env",
            ".env",
            ".env.local"
        ]
        
        exposed_secrets = []
        for env_file in env_files:
            if os.path.exists(env_file):
                with open(env_file, 'r') as f:
                    content = f.read()
                    if any(secret in content.lower() for secret in [
                        'password', 'secret', 'key', 'token', 'private'
                    ]):
                        exposed_secrets.append(env_file)
        
        if exposed_secrets:
            self.log_test(
                "Environment Variable Security",
                False,
                f"Potential secrets found in: {', '.join(exposed_secrets)}",
                "critical"
            )
        else:
            self.log_test("Environment Variable Security", True, "No exposed secrets detected")
        
        # Check .gitignore security
        gitignore_path = ".gitignore"
        if os.path.exists(gitignore_path):
            with open(gitignore_path, 'r') as f:
                gitignore_content = f.read()
                
            required_entries = [
                ".env",
                "*.key",
                "*.pem",
                "service-account-key.json"
            ]
            
            missing_entries = []
            for entry in required_entries:
                if entry not in gitignore_content:
                    missing_entries.append(entry)
            
            if missing_entries:
                self.log_test(
                    "Gitignore Security",
                    False,
                    f"Missing entries: {', '.join(missing_entries)}",
                    "high"
                )
            else:
                self.log_test("Gitignore Security", True, "All sensitive files protected")
    
    def test_backend_security(self):
        """Test backend security implementation"""
        print("\n🔍 Testing Backend Security...")
        
        try:
            # Test configuration loading
            from app.core.config import settings
            self.log_test("Backend Config Loading", True, "Configuration loads successfully")
            
            # Test security utilities
            from app.core.security import SecurityUtils
            token = SecurityUtils.generate_secure_token()
            session_id = SecurityUtils.generate_session_id()
            
            if len(token) >= 32 and len(session_id) >= 32:
                self.log_test("Security Token Generation", True, "Secure tokens generated")
            else:
                self.log_test("Security Token Generation", False, "Token length insufficient", "high")
            
            # Test password hashing
            password = "test_password_123"
            hashed = SecurityUtils.hash_password(password)
            verified = SecurityUtils.verify_password(password, hashed)
            
            if verified:
                self.log_test("Password Hashing", True, "Password hashing works correctly")
            else:
                self.log_test("Password Hashing", False, "Password verification failed", "high")
            
            # Test input validation
            from app.core.security import validate_email, validate_phone, sanitize_input
            
            test_cases = [
                ("validate_email", validate_email, "test@example.com", True),
                ("validate_email_invalid", validate_email, "invalid-email", False),
                ("validate_phone", validate_phone, "+1234567890", True),
                ("sanitize_input", sanitize_input, "<script>alert('xss')</script>", "alertxss")
            ]
            
            for test_name, func, input_val, expected in test_cases:
                result = func(input_val)
                if (expected is True and result) or (expected != True and result == expected):
                    self.log_test(f"Input Validation - {test_name}", True, "Input validation works")
                else:
                    self.log_test(f"Input Validation - {test_name}", False, "Input validation failed", "medium")
            
        except ImportError as e:
            self.log_test("Backend Security Import", False, f"Import error: {str(e)}", "critical")
        except Exception as e:
            self.log_test("Backend Security Test", False, f"Unexpected error: {str(e)}", "critical")
    
    def test_frontend_security(self):
        """Test frontend security"""
        print("\n🔍 Testing Frontend Security...")
        
        # Check for exposed API keys in frontend
        frontend_dirs = ["frontend/src", "frontend"]
        exposed_keys = []
        
        for frontend_dir in frontend_dirs:
            if os.path.exists(frontend_dir):
                for root, dirs, files in os.walk(frontend_dir):
                    for file in files:
                        if file.endswith(('.ts', '.tsx', '.js', '.jsx')):
                            file_path = os.path.join(root, file)
                            try:
                                with open(file_path, 'r', encoding='utf-8') as f:
                                    content = f.read()
                                    if any(key in content for key in [
                                        'VITE_SUPABASE_ANON_KEY',
                                        'VITE_FIREBASE_API_KEY',
                                        'sk-', 'pk_', 'secret_'
                                    ]):
                                        exposed_keys.append(file_path)
                            except:
                                continue
        
        if exposed_keys:
            self.log_test(
                "Frontend API Key Security",
                False,
                f"Potential API keys found in: {', '.join(exposed_keys[:3])}",
                "medium"
            )
        else:
            self.log_test("Frontend API Key Security", True, "No exposed API keys detected")
        
        # Test frontend build
        try:
            result = subprocess.run(
                ["npm", "run", "build"],
                cwd="frontend",
                capture_output=True,
                text=True,
                timeout=300
            )
            
            if result.returncode == 0:
                self.log_test("Frontend Build Security", True, "Build completed without errors")
            else:
                self.log_test(
                    "Frontend Build Security",
                    False,
                    f"Build failed: {result.stderr[:200]}",
                    "high"
                )
        except subprocess.TimeoutExpired:
            self.log_test("Frontend Build Security", False, "Build timeout", "medium")
        except Exception as e:
            self.log_test("Frontend Build Security", False, f"Build error: {str(e)}", "medium")
    
    def test_network_security(self):
        """Test network security and open ports"""
        print("\n🔍 Testing Network Security...")
        
        # Check for common development ports
        dev_ports = [3000, 3001, 5173, 5174, 5175, 8000, 8080]
        open_dev_ports = []
        
        for port in dev_ports:
            try:
                import socket
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                sock.settimeout(1)
                result = sock.connect_ex(('localhost', port))
                if result == 0:
                    open_dev_ports.append(port)
                sock.close()
            except:
                continue
        
        if open_dev_ports:
            self.log_test(
                "Development Port Security",
                False,
                f"Open development ports: {open_dev_ports}",
                "low"
            )
        else:
            self.log_test("Development Port Security", True, "No unexpected development ports")
    
    def test_dependency_security(self):
        """Test dependency security"""
        print("\n🔍 Testing Dependency Security...")
        
        # Check backend dependencies
        try:
            result = subprocess.run(
                ["pip", "list"],
                cwd="backend",
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                packages = result.stdout.split('\n')
                outdated_packages = []
                
                for package in packages:
                    if '==' in package and any(old in package for old in ['==0.', '==1.', '==2.']):
                        outdated_packages.append(package.split('==')[0])
                
                if outdated_packages:
                    self.log_test(
                        "Backend Dependency Security",
                        False,
                        f"Potentially outdated packages: {len(outdated_packages)} packages",
                        "medium"
                    )
                else:
                    self.log_test("Backend Dependency Security", True, "Dependencies appear up-to-date")
            else:
                self.log_test("Backend Dependency Security", False, "Could not check dependencies", "low")
        except Exception as e:
            self.log_test("Backend Dependency Security", False, f"Dependency check failed: {str(e)}", "low")
    
    def calculate_security_score(self):
        """Calculate overall security score"""
        total_tests = self.results["tests_passed"] + self.results["tests_failed"]
        if total_tests == 0:
            return 0
        
        base_score = (self.results["tests_passed"] / total_tests) * 100
        
        # Deduct points for critical vulnerabilities
        critical_count = len([v for v in self.results["vulnerabilities"] if v["severity"] == "critical"])
        high_count = len([v for v in self.results["vulnerabilities"] if v["severity"] == "high"])
        
        score = base_score - (critical_count * 25) - (high_count * 10)
        return max(0, min(100, score))
    
    def generate_recommendations(self):
        """Generate security recommendations"""
        recommendations = []
        
        for vuln in self.results["vulnerabilities"]:
            if vuln["severity"] == "critical":
                recommendations.append(f"🔴 CRITICAL: {vuln['test']} - {vuln['details']}")
            elif vuln["severity"] == "high":
                recommendations.append(f"🟠 HIGH: {vuln['test']} - {vuln['details']}")
            else:
                recommendations.append(f"🟡 MEDIUM: {vuln['test']} - {vuln['details']}")
        
        # General recommendations
        recommendations.extend([
            "🔒 Enable HTTPS in production",
            "🔒 Implement Content Security Policy (CSP)",
            "🔒 Set up security monitoring and alerting",
            "🔒 Regular security audits and penetration testing",
            "🔒 Keep dependencies updated",
            "🔒 Implement proper logging and monitoring"
        ])
        
        return recommendations
    
    def run_full_audit(self):
        """Run complete security audit"""
        print("🛡️  RPM Platform Security Audit")
        print("=" * 50)
        
        # Run all tests
        self.test_environment_security()
        self.test_backend_security()
        self.test_frontend_security()
        self.test_network_security()
        self.test_dependency_security()
        
        # Calculate results
        self.results["security_score"] = self.calculate_security_score()
        self.results["recommendations"] = self.generate_recommendations()
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 SECURITY AUDIT SUMMARY")
        print("=" * 50)
        
        print(f"Tests Passed: {self.results['tests_passed']}")
        print(f"Tests Failed: {self.results['tests_failed']}")
        print(f"Security Score: {self.results['security_score']:.1f}/100")
        
        if self.results["vulnerabilities"]:
            print(f"\n🚨 VULNERABILITIES FOUND: {len(self.results['vulnerabilities'])}")
            for vuln in self.results["vulnerabilities"]:
                severity_emoji = "🔴" if vuln["severity"] == "critical" else "🟠" if vuln["severity"] == "high" else "🟡"
                print(f"  {severity_emoji} {vuln['test']}: {vuln['details']}")
        
        print(f"\n📋 RECOMMENDATIONS:")
        for i, rec in enumerate(self.results["recommendations"][:10], 1):
            print(f"  {i}. {rec}")
        
        # Save results
        report_path = "security_audit_report.json"
        with open(report_path, 'w') as f:
            json.dump(self.results, f, indent=2)
        
        print(f"\n💾 Detailed report saved to: {report_path}")
        
        return self.results

def main():
    """Main function"""
    auditor = SecurityAuditor()
    results = auditor.run_full_audit()
    
    # Exit with appropriate code
    if results["security_score"] < 70:
        print("\n❌ SECURITY AUDIT FAILED - Score below 70")
        sys.exit(1)
    elif results["security_score"] < 90:
        print("\n⚠️  SECURITY AUDIT WARNING - Score below 90")
        sys.exit(2)
    else:
        print("\n✅ SECURITY AUDIT PASSED")
        sys.exit(0)

if __name__ == "__main__":
    main()
