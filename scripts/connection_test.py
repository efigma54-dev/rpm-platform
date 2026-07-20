#!/usr/bin/env python3
"""
RPM Platform Connection Testing Script
Comprehensive testing of Supabase, Firebase, and API integrations
"""
import os
import sys
import json
import time
import requests
import subprocess
from pathlib import Path
from typing import Dict, List, Any, Optional

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / "backend"))

class ConnectionTester:
    """Comprehensive connection tester for RPM Platform"""
    
    def __init__(self):
        self.results = {
            "timestamp": time.time(),
            "connection_score": 0,
            "services": {},
            "recommendations": [],
            "tests_passed": 0,
            "tests_failed": 0
        }
    
    def log_test(self, service: str, test_name: str, passed: bool, details: str = ""):
        """Log test results"""
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} {service} - {test_name}: {details}")
        
        if service not in self.results["services"]:
            self.results["services"][service] = {
                "passed": 0,
                "failed": 0,
                "tests": []
            }
        
        self.results["services"][service]["tests"].append({
            "name": test_name,
            "passed": passed,
            "details": details
        })
        
        if passed:
            self.results["services"][service]["passed"] += 1
            self.results["tests_passed"] += 1
        else:
            self.results["services"][service]["failed"] += 1
            self.results["tests_failed"] += 1
    
    def test_supabase_connection(self):
        """Test Supabase database connection"""
        print("\n🗄️ Testing Supabase Connection...")
        
        try:
            # Test configuration loading
            from app.core.config import settings
            
            if not settings.supabase_url:
                self.log_test("Supabase", "Configuration", False, "Supabase URL not configured")
                return
            
            self.log_test("Supabase", "Configuration", True, f"URL: {settings.supabase_url}")
            
            # Test HTTP connection to Supabase
            try:
                response = requests.get(f"{settings.supabase_url}/rest/v1/", timeout=10)
                if response.status_code == 200:
                    self.log_test("Supabase", "HTTP Connection", True, "REST API accessible")
                else:
                    self.log_test("Supabase", "HTTP Connection", False, f"Status: {response.status_code}")
            except requests.exceptions.RequestException as e:
                self.log_test("Supabase", "HTTP Connection", False, f"Connection error: {str(e)}")
            
            # Test Supabase client (if available)
            try:
                from supabase import create_client
                
                # Create client with test credentials
                client = create_client(
                    settings.supabase_url,
                    settings.supabase_service_key
                )
                
                # Test basic query
                try:
                    result = client.table('patients').select('count').execute()
                    self.log_test("Supabase", "Client Query", True, "Query executed successfully")
                except Exception as e:
                    self.log_test("Supabase", "Client Query", False, f"Query failed: {str(e)}")
                
            except ImportError:
                self.log_test("Supabase", "Client Library", False, "Supabase client not installed")
            except Exception as e:
                self.log_test("Supabase", "Client Library", False, f"Client error: {str(e)}")
            
        except ImportError:
            self.log_test("Supabase", "Configuration", False, "Backend configuration not available")
        except Exception as e:
            self.log_test("Supabase", "General", False, f"Unexpected error: {str(e)}")
    
    def test_firebase_connection(self):
        """Test Firebase connection"""
        print("\n🔥 Testing Firebase Connection...")
        
        try:
            from app.core.config import settings
            
            if not settings.firebase_project_id:
                self.log_test("Firebase", "Configuration", False, "Firebase project ID not configured")
                return
            
            self.log_test("Firebase", "Configuration", True, f"Project: {settings.firebase_project_id}")
            
            # Test Firebase Admin SDK
            try:
                import firebase_admin
                from firebase_admin import credentials, auth
                
                # Check if already initialized
                if not firebase_admin._apps:
                    if settings.firebase_private_key:
                        # Create credentials from private key
                        cred = credentials.Certificate({
                            "type": "service_account",
                            "project_id": settings.firebase_project_id,
                            "private_key": settings.firebase_private_key,
                            "client_email": settings.firebase_client_email or "test@example.com"
                        })
                        firebase_admin.initialize_app(cred)
                    else:
                        # Initialize without credentials for testing
                        firebase_admin.initialize_app(options={"projectId": settings.firebase_project_id})
                
                self.log_test("Firebase", "Admin SDK", True, "Firebase Admin SDK initialized")
                
                # Test auth service
                try:
                    # Test user creation (will fail with demo credentials but tests connection)
                    user = auth.create_user(
                        uid="test-user-123",
                        email="test@example.com",
                        password="testpassword123"
                    )
                    auth.delete_user("test-user-123")
                    self.log_test("Firebase", "Auth Service", True, "Auth service working")
                except Exception as e:
                    if "permission-denied" in str(e).lower() or "invalid-credential" in str(e).lower():
                        self.log_test("Firebase", "Auth Service", False, "Invalid credentials (expected in demo)")
                    else:
                        self.log_test("Firebase", "Auth Service", False, f"Auth error: {str(e)}")
                
            except ImportError:
                self.log_test("Firebase", "Admin SDK", False, "Firebase Admin SDK not installed")
            except Exception as e:
                self.log_test("Firebase", "Admin SDK", False, f"SDK error: {str(e)}")
            
            # Test Firebase REST API
            try:
                if settings.firebase_web_api_key:
                    url = f"https://identitytoolkit.googleapis.com/v1/projects/{settings.firebase_project_id}:lookup?key={settings.firebase_web_api_key}"
                    response = requests.post(url, json={"idToken": "test"}, timeout=10)
                    # Will fail with invalid token but tests connection
                    if response.status_code in [400, 401, 403]:
                        self.log_test("Firebase", "REST API", True, "API endpoint accessible")
                    else:
                        self.log_test("Firebase", "REST API", False, f"Unexpected status: {response.status_code}")
                else:
                    self.log_test("Firebase", "REST API", False, "Web API key not configured")
            except Exception as e:
                self.log_test("Firebase", "REST API", False, f"API error: {str(e)}")
                
        except ImportError:
            self.log_test("Firebase", "Configuration", False, "Backend configuration not available")
        except Exception as e:
            self.log_test("Firebase", "General", False, f"Unexpected error: {str(e)}")
    
    def test_api_endpoints(self):
        """Test API endpoints"""
        print("\n🌐 Testing API Endpoints...")
        
        # Test backend health endpoint
        try:
            response = requests.get("http://localhost:8000/health", timeout=5)
            if response.status_code == 200:
                health_data = response.json()
                self.log_test("API", "Health Endpoint", True, f"Status: {health_data.get('status', 'unknown')}")
            else:
                self.log_test("API", "Health Endpoint", False, f"Status: {response.status_code}")
        except requests.exceptions.ConnectionError:
            self.log_test("API", "Health Endpoint", False, "Backend not running on port 8000")
        except Exception as e:
            self.log_test("API", "Health Endpoint", False, f"Error: {str(e)}")
        
        # Test API documentation
        try:
            response = requests.get("http://localhost:8000/docs", timeout=5)
            if response.status_code == 200:
                self.log_test("API", "Documentation", True, "API docs accessible")
            else:
                self.log_test("API", "Documentation", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("API", "Documentation", False, f"Error: {str(e)}")
        
        # Test API security endpoint
        try:
            response = requests.get("http://localhost:8000/api/health", timeout=5)
            if response.status_code == 200:
                self.log_test("API", "Security Endpoint", True, "Security info accessible")
            else:
                self.log_test("API", "Security Endpoint", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("API", "Security Endpoint", False, f"Error: {str(e)}")
    
    def test_frontend_connection(self):
        """Test frontend build and connection"""
        print("\n🎨 Testing Frontend Connection...")
        
        # Test if frontend is built
        dist_path = Path("frontend/dist")
        if dist_path.exists():
            self.log_test("Frontend", "Build Output", True, "Frontend built successfully")
            
            # Check for index.html
            index_file = dist_path / "index.html"
            if index_file.exists():
                self.log_test("Frontend", "Index File", True, "index.html exists")
            else:
                self.log_test("Frontend", "Index File", False, "index.html missing")
            
            # Check for assets
            assets_path = dist_path / "assets"
            if assets_path.exists():
                asset_files = list(assets_path.glob("*"))
                self.log_test("Frontend", "Assets", True, f"Found {len(asset_files)} asset files")
            else:
                self.log_test("Frontend", "Assets", False, "Assets folder missing")
        else:
            self.log_test("Frontend", "Build Output", False, "Frontend not built")
        
        # Test frontend development server
        try:
            response = requests.get("http://localhost:5173", timeout=5)
            if response.status_code == 200:
                self.log_test("Frontend", "Dev Server", True, "Dev server running")
            else:
                self.log_test("Frontend", "Dev Server", False, f"Status: {response.status_code}")
        except requests.exceptions.ConnectionError:
            self.log_test("Frontend", "Dev Server", False, "Dev server not running on port 5173")
        except Exception as e:
            self.log_test("Frontend", "Dev Server", False, f"Error: {str(e)}")
    
    def test_database_schemas(self):
        """Test database schemas and migrations"""
        print("\n🗃️ Testing Database Schemas...")
        
        # Check for Supabase schema file
        schema_file = Path("supabase_schema.sql")
        if schema_file.exists():
            self.log_test("Database", "Schema File", True, "supabase_schema.sql exists")
            
            # Check schema content
            try:
                with open(schema_file, 'r') as f:
                    schema_content = f.read()
                
                required_tables = ['users', 'patients', 'vitals', 'alerts']
                found_tables = []
                for table in required_tables:
                    if f"CREATE TABLE {table}" in schema_content.upper():
                        found_tables.append(table)
                
                if len(found_tables) == len(required_tables):
                    self.log_test("Database", "Required Tables", True, f"All {len(required_tables)} tables found")
                else:
                    self.log_test("Database", "Required Tables", False, f"Missing tables: {set(required_tables) - set(found_tables)}")
                
            except Exception as e:
                self.log_test("Database", "Schema File", False, f"Error reading schema: {str(e)}")
        else:
            self.log_test("Database", "Schema File", False, "supabase_schema.sql not found")
        
        # Check for migration files
        migrations_path = Path("supabase/migrations")
        if migrations_path.exists():
            migration_files = list(migrations_path.glob("*.sql"))
            self.log_test("Database", "Migrations", True, f"Found {len(migration_files)} migration files")
        else:
            self.log_test("Database", "Migrations", False, "No migrations folder found")
    
    def calculate_connection_score(self):
        """Calculate overall connection score"""
        total_tests = self.results["tests_passed"] + self.results["tests_failed"]
        if total_tests == 0:
            return 0
        
        base_score = (self.results["tests_passed"] / total_tests) * 100
        
        # Bonus points for critical services
        critical_services = ["Supabase", "Firebase", "API"]
        bonus = 0
        for service in critical_services:
            if service in self.results["services"]:
                service_tests = self.results["services"][service]
                if service_tests["passed"] > 0 and service_tests["failed"] == 0:
                    bonus += 5
        
        return min(100, base_score + bonus)
    
    def generate_recommendations(self):
        """Generate connection recommendations"""
        recommendations = []
        
        # Service-specific recommendations
        for service_name, service_data in self.results["services"].items():
            if service_data["failed"] > 0:
                failed_tests = [t["name"] for t in service_data["tests"] if not t["passed"]]
                recommendations.append(f"🔧 Fix {service_name} issues: {', '.join(failed_tests)}")
        
        # General recommendations
        recommendations.extend([
            "🔑 Ensure all environment variables are properly configured",
            "🔑 Verify API keys and credentials are correct",
            "🔑 Test connections in production environment",
            "🔑 Set up monitoring for service health",
            "🔑 Implement retry logic for network requests",
            "🔑 Add connection pooling for database",
            "🔑 Configure proper timeouts for API calls"
        ])
        
        return recommendations
    
    def run_full_test(self):
        """Run complete connection test"""
        print("🔗 RPM Platform Connection Testing")
        print("=" * 50)
        
        # Run all tests
        self.test_supabase_connection()
        self.test_firebase_connection()
        self.test_api_endpoints()
        self.test_frontend_connection()
        self.test_database_schemas()
        
        # Calculate results
        self.results["connection_score"] = self.calculate_connection_score()
        self.results["recommendations"] = self.generate_recommendations()
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 CONNECTION TEST SUMMARY")
        print("=" * 50)
        
        print(f"Tests Passed: {self.results['tests_passed']}")
        print(f"Tests Failed: {self.results['tests_failed']}")
        print(f"Connection Score: {self.results['connection_score']:.1f}/100")
        
        print(f"\n🔍 Service Status:")
        for service_name, service_data in self.results["services"].items():
            status = "✅ HEALTHY" if service_data["failed"] == 0 else "⚠️  ISSUES"
            print(f"  {service_name}: {status} ({service_data['passed']}/{service_data['passed'] + service_data['failed']} tests)")
        
        print(f"\n📋 Recommendations:")
        for i, rec in enumerate(self.results["recommendations"][:10], 1):
            print(f"  {i}. {rec}")
        
        # Save results
        report_path = "connection_test_report.json"
        with open(report_path, 'w') as f:
            json.dump(self.results, f, indent=2)
        
        print(f"\n💾 Detailed report saved to: {report_path}")
        
        return self.results

def main():
    """Main function"""
    tester = ConnectionTester()
    results = tester.run_full_test()
    
    # Exit with appropriate code
    if results["connection_score"] < 50:
        print("\n❌ CONNECTION TEST FAILED - Score below 50")
        sys.exit(1)
    elif results["connection_score"] < 80:
        print("\n⚠️  CONNECTION TEST WARNING - Score below 80")
        sys.exit(2)
    else:
        print("\n✅ CONNECTION TEST PASSED")
        sys.exit(0)

if __name__ == "__main__":
    main()
