#!/usr/bin/env python3
"""
Production Testing Script
Comprehensive testing of production deployment
"""
import requests
import json
import time
from datetime import datetime

class ProductionTester:
    """Test production deployment"""
    
    def __init__(self, domain):
        self.domain = domain
        self.base_url = f"https://{domain}"
        self.api_url = f"https://{domain}/api"
        self.results = {}
    
    def test_frontend(self):
        """Test frontend accessibility"""
        print("🌐 Testing Frontend...")
        
        try:
            response = requests.get(self.base_url, timeout=10)
            self.results['frontend'] = {
                'status': 'healthy' if response.status_code == 200 else 'error',
                'http_status': response.status_code,
                'response_time': response.elapsed.total_seconds()
            }
            
            if response.status_code == 200:
                print("✅ Frontend accessible")
                print(f"   Response time: {response.elapsed.total_seconds():.3f}s")
            else:
                print(f"❌ Frontend error: {response.status_code}")
                
        except Exception as e:
            self.results['frontend'] = {
                'status': 'error',
                'error': str(e)
            }
            print(f"❌ Frontend test failed: {e}")
    
    def test_backend_health(self):
        """Test backend health endpoint"""
        print("🏥 Testing Backend Health...")
        
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            self.results['backend_health'] = {
                'status': 'healthy' if response.status_code == 200 else 'error',
                'http_status': response.status_code,
                'response_time': response.elapsed.total_seconds()
            }
            
            if response.status_code == 200:
                data = response.json()
                print("✅ Backend healthy")
                print(f"   Status: {data.get('status')}")
                print(f"   Response time: {response.elapsed.total_seconds():.3f}s")
            else:
                print(f"❌ Backend health error: {response.status_code}")
                
        except Exception as e:
            self.results['backend_health'] = {
                'status': 'error',
                'error': str(e)
            }
            print(f"❌ Backend health test failed: {e}")
    
    def test_firebase_integration(self):
        """Test Firebase integration"""
        print("🔥 Testing Firebase Integration...")
        
        try:
            response = requests.get(f"{self.api_url}/firebase/complete/health", timeout=10)
            self.results['firebase'] = {
                'status': 'healthy' if response.status_code == 200 else 'error',
                'http_status': response.status_code,
                'response_time': response.elapsed.total_seconds()
            }
            
            if response.status_code == 200:
                data = response.json()
                print("✅ Firebase integration healthy")
                print(f"   Firebase Initialized: {data.get('firebase_initialized')}")
                print(f"   Config Validated: {data.get('config_validated')}")
                print(f"   Response time: {response.elapsed.total_seconds():.3f}s")
            else:
                print(f"❌ Firebase integration error: {response.status_code}")
                
        except Exception as e:
            self.results['firebase'] = {
                'status': 'error',
                'error': str(e)
            }
            print(f"❌ Firebase integration test failed: {e}")
    
    def test_security_headers(self):
        """Test security headers"""
        print("🔒 Testing Security Headers...")
        
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            required_headers = [
                'X-Content-Type-Options',
                'X-Frame-Options',
                'X-XSS-Protection'
            ]
            
            headers_status = {}
            missing_headers = []
            
            for header in required_headers:
                if header in response.headers:
                    headers_status[header] = True
                else:
                    headers_status[header] = False
                    missing_headers.append(header)
            
            self.results['security'] = {
                'status': 'healthy' if not missing_headers else 'warning',
                'headers_present': headers_status,
                'missing_headers': missing_headers
            }
            
            if missing_headers:
                print(f"⚠️ Missing security headers: {missing_headers}")
            else:
                print("✅ All security headers present")
                
        except Exception as e:
            self.results['security'] = {
                'status': 'error',
                'error': str(e)
            }
            print(f"❌ Security headers test failed: {e}")
    
    def test_api_endpoints(self):
        """Test API endpoints"""
        print("🔧 Testing API Endpoints...")
        
        endpoints = [
            ('/firebase/complete/phone-signin', 'POST', {'phone_number': '+15555215554'}),
            ('/firebase/complete/create-user', 'POST', {
                'email': 'test@example.com',
                'password': 'password123',
                'display_name': 'Test User'
            }),
            ('/firebase/complete/verify-token', 'POST', {
                'id_token': 'mock_token',
                'auth_provider': 'google'
            })
        ]
        
        endpoint_results = {}
        
        for endpoint, method, data in endpoints:
            try:
                if method == 'POST':
                    response = requests.post(f"{self.api_url}{endpoint}", json=data, timeout=10)
                else:
                    response = requests.get(f"{self.api_url}{endpoint}", timeout=10)
                
                endpoint_results[endpoint] = {
                    'status': 'healthy' if response.status_code < 400 else 'error',
                    'http_status': response.status_code,
                    'response_time': response.elapsed.total_seconds()
                }
                
                status_icon = "✅" if response.status_code < 400 else "❌"
                print(f"{status_icon} {method} {endpoint}: {response.status_code}")
                
            except Exception as e:
                endpoint_results[endpoint] = {
                    'status': 'error',
                    'error': str(e)
                }
                print(f"❌ {method} {endpoint}: {e}")
        
        self.results['api_endpoints'] = endpoint_results
        
        # Overall API status
        healthy_count = sum(1 for result in endpoint_results.values() if result['status'] == 'healthy')
        total_count = len(endpoint_results)
        
        if healthy_count == total_count:
            print("✅ All API endpoints healthy")
        else:
            print(f"⚠️ {healthy_count}/{total_count} API endpoints healthy")
    
    def test_authentication_flows(self):
        """Test authentication flows (manual verification)"""
        print("🔐 Testing Authentication Flows...")
        
        # This would require manual testing in browser
        print("📝 Manual authentication testing required:")
        print("   1. Visit: https://{}/complete-auth".format(self.domain))
        print("   2. Test Google OAuth")
        print("   3. Test Phone Authentication")
        print("   4. Test Email Authentication")
        print("   5. Verify user profiles display correctly")
        
        self.results['authentication'] = {
            'status': 'requires_manual_testing',
            'url': f"https://{self.domain}/complete-auth"
        }
    
    def test_ssl_certificate(self):
        """Test SSL certificate"""
        print("🔐 Testing SSL Certificate...")
        
        try:
            response = requests.get(self.base_url, timeout=10)
            if response.url.startswith('https://'):
                print("✅ SSL certificate valid")
                self.results['ssl'] = {
                    'status': 'healthy',
                    'protocol': 'https'
                }
            else:
                print("⚠️ Not using HTTPS")
                self.results['ssl'] = {
                    'status': 'warning',
                    'protocol': 'http'
                }
                
        except Exception as e:
            self.results['ssl'] = {
                'status': 'error',
                'error': str(e)
            }
            print(f"❌ SSL test failed: {e}")
    
    def run_all_tests(self):
        """Run all production tests"""
        print("🧪 Production Testing Suite")
        print("=" * 50)
        print(f"Domain: {self.domain}")
        print(f"Timestamp: {datetime.now().isoformat()}")
        print()
        
        # Run all tests
        tests = [
            ("Frontend", self.test_frontend),
            ("Backend Health", self.test_backend_health),
            ("Firebase Integration", self.test_firebase_integration),
            ("Security Headers", self.test_security_headers),
            ("API Endpoints", self.test_api_endpoints),
            ("SSL Certificate", self.test_ssl_certificate),
            ("Authentication Flows", self.test_authentication_flows)
        ]
        
        for test_name, test_func in tests:
            test_func()
            print()
        
        # Generate report
        self.generate_report()
    
    def generate_report(self):
        """Generate test report"""
        print("📊 Production Test Report")
        print("=" * 30)
        
        # Calculate overall status
        statuses = [result.get('status') for result in self.results.values()]
        healthy_count = statuses.count('healthy')
        warning_count = statuses.count('warning')
        error_count = statuses.count('error')
        
        if error_count == 0:
            overall_status = "HEALTHY"
        elif warning_count > 0:
            overall_status = "WARNING"
        else:
            overall_status = "DEGRADED"
        
        print(f"Overall Status: {overall_status}")
        print()
        
        # Detailed results
        for test_name, result in self.results.items():
            print(f"📋 {test_name.replace('_', ' ').title()}:")
            
            if 'status' in result:
                status = result['status']
                status_icon = "✅" if status == 'healthy' else "⚠️" if status == 'warning' else "❌"
                print(f"   Status: {status_icon} {status.upper()}")
            
            if 'http_status' in result:
                print(f"   HTTP Status: {result['http_status']}")
            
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
                print(f"   Missing Headers: {result['missing_headers']}")
            
            print()
        
        # Recommendations
        self.generate_recommendations()
    
    def generate_recommendations(self):
        """Generate recommendations based on test results"""
        print("💡 Recommendations")
        print("=" * 20)
        
        recommendations = []
        
        # Check SSL
        if self.results.get('ssl', {}).get('status') != 'healthy':
            recommendations.append("Install and configure SSL certificate")
        
        # Check security headers
        if self.results.get('security', {}).get('status') != 'healthy':
            recommendations.append("Configure missing security headers")
        
        # Check API endpoints
        api_results = self.results.get('api_endpoints', {})
        failed_endpoints = [ep for ep, result in api_results.items() if result.get('status') != 'healthy']
        if failed_endpoints:
            recommendations.append(f"Fix failing endpoints: {failed_endpoints}")
        
        # Check Firebase
        if self.results.get('firebase', {}).get('status') != 'healthy':
            recommendations.append("Configure Firebase credentials properly")
        
        # Check backend
        if self.results.get('backend_health', {}).get('status') != 'healthy':
            recommendations.append("Ensure backend service is running")
        
        if not recommendations:
            print("✅ All systems are healthy!")
        else:
            for i, rec in enumerate(recommendations, 1):
                print(f"{i}. {rec}")

def main():
    """Main function"""
    if len(sys.argv) != 2:
        print("Usage: python test_production.py <domain>")
        print("Example: python test_production.py yourdomain.com")
        return False
    
    domain = sys.argv[1]
    tester = ProductionTester(domain)
    tester.run_all_tests()
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
