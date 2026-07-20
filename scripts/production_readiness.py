#!/usr/bin/env python3
"""
RPM Platform Production Readiness Verification
Comprehensive production deployment readiness assessment
"""
import os
import sys
import json
import time
import subprocess
from pathlib import Path
from typing import Dict, List, Any

class ProductionReadinessChecker:
    """Comprehensive production readiness checker"""
    
    def __init__(self):
        self.results = {
            "timestamp": time.time(),
            "readiness_score": 0,
            "categories": {},
            "critical_issues": [],
            "recommendations": [],
            "checks_passed": 0,
            "checks_failed": 0
        }
    
    def log_check(self, category: str, check_name: str, passed: bool, details: str = "", severity: str = "medium"):
        """Log check results"""
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} {category} - {check_name}: {details}")
        
        if category not in self.results["categories"]:
            self.results["categories"][category] = {
                "passed": 0,
                "failed": 0,
                "checks": []
            }
        
        self.results["categories"][category]["checks"].append({
            "name": check_name,
            "passed": passed,
            "details": details,
            "severity": severity
        })
        
        if passed:
            self.results["categories"][category]["passed"] += 1
            self.results["checks_passed"] += 1
        else:
            self.results["categories"][category]["failed"] += 1
            self.results["checks_failed"] += 1
            
            if severity == "critical":
                self.results["critical_issues"].append({
                    "category": category,
                    "check": check_name,
                    "details": details
                })
    
    def check_security_hardening(self):
        """Check security hardening"""
        print("\n🔒 Checking Security Hardening...")
        
        # Check for exposed credentials
        sensitive_files = [
            "backend/env",
            "backend/.env",
            ".env",
            ".env.local",
            ".env.production"
        ]
        
        exposed_secrets = False
        for file_path in sensitive_files:
            if os.path.exists(file_path):
                with open(file_path, 'r') as f:
                    content = f.read()
                    if any(secret in content.lower() for secret in [
                        'password', 'secret', 'key', 'token', 'private'
                    ]):
                        exposed_secrets = True
                        break
        
        if not exposed_secrets:
            self.log_check("Security", "Credential Exposure", True, "No exposed secrets detected", "critical")
        else:
            self.log_check("Security", "Credential Exposure", False, "Potentially exposed credentials found", "critical")
        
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
            
            if not missing_entries:
                self.log_check("Security", "Gitignore Protection", True, "All sensitive files protected", "critical")
            else:
                self.log_check("Security", "Gitignore Protection", False, f"Missing entries: {missing_entries}", "high")
        
        # Check for security headers in backend
        security_content = ""
        try:
            with open("backend/app/core/security.py", 'r') as f:
                security_content = f.read()
            
            security_headers = [
                "X-Content-Type-Options",
                "X-Frame-Options",
                "X-XSS-Protection",
                "Strict-Transport-Security",
                "Content-Security-Policy"
            ]
            
            missing_headers = []
            for header in security_headers:
                if header not in security_content:
                    missing_headers.append(header)
            
            if not missing_headers:
                self.log_check("Security", "Security Headers", True, "All security headers implemented", "high")
            else:
                self.log_check("Security", "Security Headers", False, f"Missing headers: {missing_headers}", "high")
                
        except FileNotFoundError:
            self.log_check("Security", "Security Headers", False, "Security module not found", "high")
        
        # Check for rate limiting
        if security_content and "limiter" in security_content:
            self.log_check("Security", "Rate Limiting", True, "Rate limiting implemented", "high")
        else:
            self.log_check("Security", "Rate Limiting", False, "Rate limiting not implemented", "high")
    
    def check_deployment_configuration(self):
        """Check deployment configuration"""
        print("\n🚀 Checking Deployment Configuration...")
        
        # Check Vercel configuration
        vercel_config = "vercel.json"
        if os.path.exists(vercel_config):
            with open(vercel_config, 'r') as f:
                vercel_data = json.load(f)
            
            if "builds" in vercel_data and "routes" in vercel_data:
                self.log_check("Deployment", "Vercel Config", True, "Vercel configuration complete")
            else:
                self.log_check("Deployment", "Vercel Config", False, "Incomplete Vercel configuration", "high")
        else:
            self.log_check("Deployment", "Vercel Config", False, "Vercel config file missing", "high")
        
        # Check Render configuration
        render_config = "render.yaml"
        if os.path.exists(render_config):
            with open(render_config, 'r') as f:
                render_content = f.read()
            
            if "services:" in render_content and "type: web" in render_content:
                self.log_check("Deployment", "Render Config", True, "Render configuration complete")
            else:
                self.log_check("Deployment", "Render Config", False, "Incomplete Render configuration", "high")
        else:
            self.log_check("Deployment", "Render Config", False, "Render config file missing", "high")
        
        # Check environment templates
        env_template = "backend/.env.example"
        if os.path.exists(env_template):
            with open(env_template, 'r') as f:
                template_content = f.read()
            
            required_vars = [
                "SUPABASE_URL",
                "SUPABASE_SERVICE_KEY",
                "SECRET_KEY"
            ]
            
            missing_vars = []
            for var in required_vars:
                if var not in template_content:
                    missing_vars.append(var)
            
            if not missing_vars:
                self.log_check("Deployment", "Environment Template", True, "Environment template complete")
            else:
                self.log_check("Deployment", "Environment Template", False, f"Missing variables: {missing_vars}", "medium")
        else:
            self.log_check("Deployment", "Environment Template", False, "Environment template missing", "medium")
    
    def check_code_quality(self):
        """Check code quality and standards"""
        print("\n📝 Checking Code Quality...")
        
        # Check frontend build
        try:
            result = subprocess.run(
                ["npm", "run", "build"],
                cwd="frontend",
                capture_output=True,
                text=True,
                timeout=60
            )
            
            if result.returncode == 0:
                self.log_check("Code Quality", "Frontend Build", True, "Frontend builds successfully", "critical")
            else:
                self.log_check("Code Quality", "Frontend Build", False, f"Build failed: {result.stderr[:100]}", "critical")
        except Exception as e:
            self.log_check("Code Quality", "Frontend Build", False, f"Build error: {str(e)}", "critical")
        
        # Check TypeScript compilation
        try:
            result = subprocess.run(
                ["npx", "tsc", "--noEmit"],
                cwd="frontend",
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                self.log_check("Code Quality", "TypeScript Compilation", True, "TypeScript compiles without errors", "critical")
            else:
                self.log_check("Code Quality", "TypeScript Compilation", False, "TypeScript compilation errors", "critical")
        except Exception as e:
            self.log_check("Code Quality", "TypeScript Compilation", False, f"Compilation error: {str(e)}", "critical")
        
        # Check Python syntax
        try:
            result = subprocess.run(
                ["python", "-m", "py_compile", "app/main.py"],
                cwd="backend",
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                self.log_check("Code Quality", "Python Syntax", True, "Python syntax is valid", "critical")
            else:
                self.log_check("Code Quality", "Python Syntax", False, "Python syntax errors", "critical")
        except Exception as e:
            self.log_check("Code Quality", "Python Syntax", False, f"Syntax error: {str(e)}", "critical")
    
    def check_performance_optimization(self):
        """Check performance optimization"""
        print("\n⚡ Checking Performance Optimization...")
        
        # Check for lazy loading
        try:
            main_file = "frontend/src/main.tsx"
            if os.path.exists(main_file):
                with open(main_file, 'r') as f:
                    main_content = f.read()
                
                if "lazy(" in main_content or "React.lazy(" in main_content:
                    self.log_check("Performance", "Lazy Loading", True, "Lazy loading implemented")
                else:
                    self.log_check("Performance", "Lazy Loading", False, "No lazy loading detected", "medium")
            else:
                self.log_check("Performance", "Lazy Loading", False, "Main file not found", "medium")
        except Exception as e:
            self.log_check("Performance", "Lazy Loading", False, f"Error checking lazy loading: {str(e)}", "medium")
        
        # Check bundle size
        dist_path = Path("frontend/dist")
        if dist_path.exists():
            total_size = 0
            for file_path in dist_path.rglob("*"):
                if file_path.is_file():
                    total_size += file_path.stat().st_size
            
            size_mb = total_size / (1024 * 1024)
            if size_mb < 20:
                self.log_check("Performance", "Bundle Size", True, f"Bundle size: {size_mb:.2f}MB")
            else:
                self.log_check("Performance", "Bundle Size", False, f"Large bundle: {size_mb:.2f}MB", "medium")
        else:
            self.log_check("Performance", "Bundle Size", False, "No build output found", "medium")
        
        # Check for caching headers
        try:
            security_file = "backend/app/core/security.py"
            if os.path.exists(security_file):
                with open(security_file, 'r') as f:
                    security_content = f.read()
                
                if "Cache-Control" in security_content:
                    self.log_check("Performance", "Caching Headers", True, "Caching headers configured")
                else:
                    self.log_check("Performance", "Caching Headers", False, "No caching headers found", "low")
        except Exception:
            self.log_check("Performance", "Caching Headers", False, "Could not check caching headers", "low")
    
    def check_monitoring_setup(self):
        """Check monitoring and logging setup"""
        print("\n📊 Checking Monitoring Setup...")
        
        # Check for logging configuration
        main_content = ""
        try:
            main_file = "backend/app/main.py"
            if os.path.exists(main_file):
                with open(main_file, 'r') as f:
                    main_content = f.read()
                
                if "logging" in main_content.lower():
                    self.log_check("Monitoring", "Logging Setup", True, "Logging configured")
                else:
                    self.log_check("Monitoring", "Logging Setup", False, "No logging configuration", "medium")
            else:
                self.log_check("Monitoring", "Logging Setup", False, "Main file not found", "medium")
        except Exception:
            self.log_check("Monitoring", "Logging Setup", False, "Could not check logging", "medium")
        
        # Check for health endpoints
        try:
            if main_content and "@app.get('/health')" in main_content:
                self.log_check("Monitoring", "Health Endpoints", True, "Health endpoints implemented")
            else:
                self.log_check("Monitoring", "Health Endpoints", False, "No health endpoints", "medium")
        except Exception:
            self.log_check("Monitoring", "Health Endpoints", False, "Could not check health endpoints", "medium")
        
        # Check for error handling
        if main_content and "exception_handler" in main_content:
            self.log_check("Monitoring", "Error Handling", True, "Error handlers implemented")
        else:
            self.log_check("Monitoring", "Error Handling", False, "No error handlers", "medium")
    
    def check_documentation(self):
        """Check documentation completeness"""
        print("\n📚 Checking Documentation...")
        
        # Check for README
        if os.path.exists("README.md"):
            with open("README.md", 'r') as f:
                readme_content = f.read()
            
            if len(readme_content) > 1000:  # Substantial content
                self.log_check("Documentation", "README", True, "Comprehensive README found")
            else:
                self.log_check("Documentation", "README", False, "README too short", "low")
        else:
            self.log_check("Documentation", "README", False, "No README found", "low")
        
        # Check for deployment guide
        deployment_guides = [
            "DEPLOYMENT_INSTRUCTIONS.md",
            "DEPLOYMENT.md",
            "COMPLETE_DEPLOYMENT_GUIDE.md"
        ]
        
        guide_found = False
        for guide in deployment_guides:
            if os.path.exists(guide):
                guide_found = True
                self.log_check("Documentation", "Deployment Guide", True, f"Found {guide}")
                break
        
        if not guide_found:
            self.log_check("Documentation", "Deployment Guide", False, "No deployment guide found", "medium")
        
        # Check for API documentation
        try:
            with open("backend/app/main.py", 'r') as f:
                main_content = f.read()
            
            if "docs_url" in main_content:
                self.log_check("Documentation", "API Docs", True, "API documentation configured")
            else:
                self.log_check("Documentation", "API Docs", False, "No API documentation", "low")
        except Exception:
            self.log_check("Documentation", "API Docs", False, "Could not check API docs", "low")
    
    def calculate_readiness_score(self):
        """Calculate overall readiness score"""
        total_checks = self.results["checks_passed"] + self.results["checks_failed"]
        if total_checks == 0:
            return 0
        
        base_score = (self.results["checks_passed"] / total_checks) * 100
        
        # Deduct points for critical issues
        critical_deduction = len(self.results["critical_issues"]) * 15
        
        return max(0, min(100, base_score - critical_deduction))
    
    def generate_recommendations(self):
        """Generate production readiness recommendations"""
        recommendations = []
        
        # Critical issue recommendations
        for issue in self.results["critical_issues"]:
            recommendations.append(f"🔴 CRITICAL: {issue['category']} - {issue['check']}")
        
        # Category-specific recommendations
        for category, data in self.results["categories"].items():
            if data["failed"] > 0:
                failed_checks = [c["name"] for c in data["checks"] if not c["passed"]]
                recommendations.append(f"🟠 Fix {category} issues: {', '.join(failed_checks)}")
        
        # General recommendations
        recommendations.extend([
            "🚀 Set up production monitoring and alerting",
            "🚀 Implement automated testing pipeline",
            "🚀 Configure backup and disaster recovery",
            "🚀 Set up SSL/TLS certificates",
            "🚀 Implement proper error tracking",
            "🚀 Configure CDN for static assets",
            "🚀 Set up database backups",
            "🚀 Implement rate limiting in production",
            "🚀 Configure security headers",
            "🚀 Set up log aggregation"
        ])
        
        return recommendations
    
    def run_full_check(self):
        """Run complete production readiness check"""
        print("🏭 RPM Platform Production Readiness Check")
        print("=" * 60)
        
        # Run all checks
        self.check_security_hardening()
        self.check_deployment_configuration()
        self.check_code_quality()
        self.check_performance_optimization()
        self.check_monitoring_setup()
        self.check_documentation()
        
        # Calculate results
        self.results["readiness_score"] = self.calculate_readiness_score()
        self.results["recommendations"] = self.generate_recommendations()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 PRODUCTION READINESS SUMMARY")
        print("=" * 60)
        
        print(f"Checks Passed: {self.results['checks_passed']}")
        print(f"Checks Failed: {self.results['checks_failed']}")
        print(f"Readiness Score: {self.results['readiness_score']:.1f}/100")
        
        if self.results["critical_issues"]:
            print(f"\n🚨 CRITICAL ISSUES: {len(self.results['critical_issues'])}")
            for issue in self.results["critical_issues"]:
                print(f"  🔴 {issue['category']}: {issue['check']}")
        
        print(f"\n📋 Category Status:")
        for category, data in self.results["categories"].items():
            status = "✅ READY" if data["failed"] == 0 else "⚠️  NEEDS WORK"
            print(f"  {category}: {status} ({data['passed']}/{data['passed'] + data['failed']} checks)")
        
        print(f"\n📋 Recommendations:")
        for i, rec in enumerate(self.results["recommendations"][:15], 1):
            print(f"  {i}. {rec}")
        
        # Save results
        report_path = "production_readiness_report.json"
        with open(report_path, 'w') as f:
            json.dump(self.results, f, indent=2)
        
        print(f"\n💾 Detailed report saved to: {report_path}")
        
        return self.results

def main():
    """Main function"""
    checker = ProductionReadinessChecker()
    results = checker.run_full_check()
    
    # Exit with appropriate code
    if results["readiness_score"] < 70:
        print("\n❌ PRODUCTION READINESS FAILED - Score below 70")
        sys.exit(1)
    elif results["readiness_score"] < 90:
        print("\n⚠️  PRODUCTION READINESS WARNING - Score below 90")
        sys.exit(2)
    else:
        print("\n✅ PRODUCTION READINESS PASSED")
        sys.exit(0)

if __name__ == "__main__":
    main()
