#!/usr/bin/env python3
"""
Health Check Script for RPM Platform
Comprehensive system health monitoring
"""
import requests
import json
import sys
from datetime import datetime

class HealthChecker:
    """Check system health and report status"""
    
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.frontend_url = "http://localhost:5174"
        self.results = {}
    
    def check_backend_health(self):
        """Check backend health endpoint"""
        try:
            response = requests.get(f"{self.backend_url}/health", timeout=10)
            if response.status_code == 200:
                data = response.json()
                self.results['backend_health'] = {
                    'status': 'healthy',
                    'response_time': response.elapsed.total_seconds(),
                    'data': data
                }
                return True
            else:
                self.results['backend_health'] = {
                    'status': 'unhealthy',
                    'error': f"HTTP {response.status_code}"
                }
                return False
        except Exception as e:
            self.results['backend_health'] = {
                'status': 'error',
                'error': str(e)
            }
            return False
    
    def check_security_headers(self):
        """Check security headers"""
        try:
            response = requests.get(f"{self.backend_url}/health", timeout=10)
            required_headers = [
                'X-Content-Type-Options',
                'X-Frame-Options',
                'X-XSS-Protection'
            ]
            
            headers_status = {}
            for header in required_headers:
                headers_status[header] = header in response.headers
            
            missing_headers = [h for h, present in headers_status.items() if not present]
            
            self.results['security_headers'] = {
                'status': 'healthy' if not missing_headers else 'warning',
                'headers_present': headers_status,
                'missing_headers': missing_headers
            }
            return len(missing_headers) == 0
        except Exception as e:
            self.results['security_headers'] = {
                'status': 'error',
                'error': str(e)
            }
            return False
    
    def check_firebase_health(self):
        """Check Firebase integration health"""
        try:
            response = requests.get(f"{self.backend_url}/api/firebase/complete/health", timeout=10)
            if response.status_code == 200:
                data = response.json()
                self.results['firebase_health'] = {
                    'status': data.get('status', 'unknown'),
                    'firebase_initialized': data.get('firebase_initialized', False),
                    'config_validated': data.get('config_validated', False),
                    'auth_providers': data.get('auth_providers', {})
                }
                return data.get('status') == 'healthy'
            else:
                self.results['firebase_health'] = {
                    'status': 'error',
                    'error': f"HTTP {response.status_code}"
                }
                return False
        except Exception as e:
            self.results['firebase_health'] = {
                'status': 'error',
                'error': str(e)
            }
            return False
    
    def check_api_endpoints(self):
        """Check critical API endpoints"""
        endpoints = [
            ('/api/security/health', 'GET'),
            ('/api/firebase/complete/config', 'GET'),
            ('/api/firebase/complete/phone-signin', 'POST'),
            ('/api/firebase/complete/create-user', 'POST')
        ]
        
        results = {}
        for endpoint, method in endpoints:
            try:
                if method == 'GET':
                    response = requests.get(f"{self.backend_url}{endpoint}", timeout=10)
                else:
                    response = requests.post(f"{self.backend_url}{endpoint}", 
                                         json={'test': 'data'}, timeout=10)
                
                results[endpoint] = {
                    'status': 'healthy' if response.status_code < 400 else 'error',
                    'http_status': response.status_code,
                    'response_time': response.elapsed.total_seconds()
                }
            except Exception as e:
                results[endpoint] = {
                    'status': 'error',
                    'error': str(e)
                }
        
        self.results['api_endpoints'] = results
        return all(r['status'] == 'healthy' for r in results.values())
    
    def check_frontend_health(self):
        """Check frontend accessibility"""
        try:
            response = requests.get(self.frontend_url, timeout=10)
            self.results['frontend_health'] = {
                'status': 'healthy' if response.status_code == 200 else 'error',
                'http_status': response.status_code,
                'response_time': response.elapsed.total_seconds()
            }
            return response.status_code == 200
        except Exception as e:
            self.results['frontend_health'] = {
                'status': 'error',
                'error': str(e)
            }
            return False
    
    def run_all_checks(self):
        """Run all health checks"""
        print("🏥 RPM Platform Health Check")
        print("=" * 50)
        print(f"Timestamp: {datetime.now().isoformat()}")
        print()
        
        # Run all checks
        checks = [
            ("Backend Health", self.check_backend_health),
            ("Security Headers", self.check_security_headers),
            ("Firebase Integration", self.check_firebase_health),
            ("API Endpoints", self.check_api_endpoints),
            ("Frontend Health", self.check_frontend_health)
        ]
        
        for check_name, check_func in checks:
            print(f"🔍 Checking {check_name}...")
            success = check_func()
            status = "✅" if success else "❌"
            print(f"{status} {check_name}: {'Passed' if success else 'Failed'}")
            print()
        
        # Generate report
        self.generate_report()
    
    def generate_report(self):
        """Generate health report"""
        print("📊 Health Report")
        print("=" * 30)
        
        overall_status = "healthy"
        for check_name, result in self.results.items():
            if result.get('status') in ['error', 'unhealthy']:
                overall_status = "degraded"
        
        print(f"Overall Status: {overall_status.upper()}")
        print()
        
        # Detailed results
        for check_name, result in self.results.items():
            print(f"📋 {check_name.replace('_', ' ').title()}:")
            
            if 'status' in result:
                status_icon = "✅" if result['status'] == 'healthy' else "❌"
                print(f"   Status: {status_icon} {result['status']}")
            
            if 'response_time' in result:
                print(f"   Response Time: {result['response_time']:.3f}s")
            
            if 'error' in result:
                print(f"   Error: {result['error']}")
            
            if 'headers_present' in result:
                print("   Security Headers:")
                for header, present in result['headers_present'].items():
                    icon = "✅" if present else "❌"
                    print(f"     {icon} {header}")
            
            if 'missing_headers' in result and result['missing_headers']:
                print(f"   Missing Headers: {', '.join(result['missing_headers'])}")
            
            if 'firebase_initialized' in result:
                print(f"   Firebase Initialized: {'✅' if result['firebase_initialized'] else '❌'}")
                print(f"   Config Validated: {'✅' if result['config_validated'] else '❌'}")
                
                if 'auth_providers' in result:
                    print("   Auth Providers:")
                    for provider, enabled in result['auth_providers'].items():
                        icon = "✅" if enabled else "❌"
                        print(f"     {icon} {provider}: {enabled}")
            
            print()
        
        # Recommendations
        self.generate_recommendations()
    
    def generate_recommendations(self):
        """Generate recommendations based on health check"""
        print("💡 Recommendations")
        print("=" * 20)
        
        recommendations = []
        
        # Check backend health
        if self.results.get('backend_health', {}).get('status') != 'healthy':
            recommendations.append("Start backend server: cd backend && python -m app.main")
        
        # Check security headers
        if self.results.get('security_headers', {}).get('status') != 'healthy':
            recommendations.append("Ensure security middleware is properly configured")
        
        # Check Firebase
        if self.results.get('firebase_health', {}).get('status') != 'healthy':
            recommendations.append("Configure Firebase credentials in backend/env")
        
        # Check frontend
        if self.results.get('frontend_health', {}).get('status') != 'healthy':
            recommendations.append("Start frontend server: cd frontend && npm run dev")
        
        # Check API endpoints
        api_results = self.results.get('api_endpoints', {})
        failed_endpoints = [ep for ep, result in api_results.items() 
                          if result.get('status') != 'healthy']
        
        if failed_endpoints:
            recommendations.append(f"Fix failing endpoints: {', '.join(failed_endpoints)}")
        
        if not recommendations:
            print("✅ All systems are healthy!")
        else:
            for i, rec in enumerate(recommendations, 1):
                print(f"{i}. {rec}")

def main():
    """Main function"""
    checker = HealthChecker()
    
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == 'quick':
            # Quick health check
            print("🏥 Quick Health Check")
            backend_healthy = checker.check_backend_health()
            firebase_healthy = checker.check_firebase_health()
            
            if backend_healthy and firebase_healthy:
                print("✅ System is healthy!")
                sys.exit(0)
            else:
                print("❌ System has issues!")
                sys.exit(1)
        
        elif command == 'api':
            # Check only API endpoints
            print("🔍 API Endpoints Check")
            checker.check_api_endpoints()
            checker.generate_report()
        
        else:
            print("Usage: python health_check.py [quick|api]")
            print("  quick - Quick health check")
            print("  api   - Check API endpoints only")
            print("  (no args) - Full health check")
    else:
        checker.run_all_checks()

if __name__ == "__main__":
    main()
