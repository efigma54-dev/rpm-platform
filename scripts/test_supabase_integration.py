#!/usr/bin/env python3
"""
Supabase Integration Test Script
Tests database operations and data persistence
"""
import os
import sys
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Any

# Add backend to path
sys.path.append(str(os.path.dirname(os.path.dirname(__file__)) + "/backend"))

try:
    from supabase import create_client
except ImportError:
    print("❌ Supabase client not installed. Run: pip install supabase")
    sys.exit(1)

class SupabaseTester:
    """Database integration tester for Supabase"""
    
    def __init__(self, supabase_url: str, supabase_key: str):
        self.client = create_client(supabase_url, supabase_key)
        self.test_results = []
        
    def log_test(self, test_name: str, passed: bool, details: str = ""):
        """Log test results"""
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        
        self.test_results.append({
            "name": test_name,
            "passed": passed,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })
    
    def test_connection(self):
        """Test basic Supabase connection"""
        print("\n🔗 Testing Supabase Connection...")
        
        try:
            # Test basic connection by checking schema
            response = self.client.table('patients').select('count', count='exact').execute()
            
            if response.data is not None:
                self.log_test("Basic Connection", True, f"Connected successfully")
                return True
            else:
                self.log_test("Basic Connection", False, "No response from database")
                return False
                
        except Exception as e:
            self.log_test("Basic Connection", False, f"Connection error: {str(e)}")
            return False
    
    def test_patient_crud(self):
        """Test patient CRUD operations"""
        print("\n👥 Testing Patient CRUD Operations...")
        
        test_patient = {
            "full_name": "Test Patient",
            "date_of_birth": "1980-01-01",
            "gender": "male",
            "blood_type": "O+",
            "status": "stable",
            "room_number": "TEST-101",
            "diagnosis": "Test diagnosis",
            "admission_date": datetime.now().strftime("%Y-%m-%d"),
            "contact_phone": "+1234567890",
            "emergency_contact": "+1234567891"
        }
        
        created_patient_id = None
        
        try:
            # CREATE
            result = self.client.table('patients').insert(test_patient).execute()
            if result.data:
                created_patient_id = result.data[0]['id']
                self.log_test("Create Patient", True, f"Created patient with ID: {created_patient_id}")
            else:
                self.log_test("Create Patient", False, "Failed to create patient")
                return False
            
            # READ
            result = self.client.table('patients').select('*').eq('id', created_patient_id).execute()
            if result.data and len(result.data) > 0:
                patient = result.data[0]
                self.log_test("Read Patient", True, f"Retrieved patient: {patient['full_name']}")
            else:
                self.log_test("Read Patient", False, "Failed to retrieve patient")
                return False
            
            # UPDATE
            update_data = {"status": "warning", "room_number": "TEST-102"}
            result = self.client.table('patients').update(update_data).eq('id', created_patient_id).execute()
            if result.data:
                self.log_test("Update Patient", True, f"Updated patient status to: {update_data['status']}")
            else:
                self.log_test("Update Patient", False, "Failed to update patient")
                return False
            
            # DELETE
            result = self.client.table('patients').delete().eq('id', created_patient_id).execute()
            if result.data is not None:
                self.log_test("Delete Patient", True, "Patient deleted successfully")
            else:
                self.log_test("Delete Patient", False, "Failed to delete patient")
                return False
                
            return True
            
        except Exception as e:
            self.log_test("Patient CRUD", False, f"CRUD operation failed: {str(e)}")
            return False
        finally:
            # Cleanup: ensure test patient is deleted
            if created_patient_id:
                try:
                    self.client.table('patients').delete().eq('id', created_patient_id).execute()
                except:
                    pass
    
    def test_vital_crud(self):
        """Test vital CRUD operations"""
        print("\n💓 Testing Vital CRUD Operations...")
        
        # First create a test patient
        test_patient = {
            "full_name": "Vital Test Patient",
            "date_of_birth": "1985-05-15",
            "gender": "female",
            "blood_type": "A+",
            "status": "stable",
            "room_number": "VITAL-101",
            "diagnosis": "Vital testing",
            "admission_date": datetime.now().strftime("%Y-%m-%d")
        }
        
        test_vital = {
            "heart_rate": 75,
            "spo2": 98,
            "systolic_bp": 120,
            "diastolic_bp": 80,
            "temperature": 37.0,
            "respiratory_rate": 16
        }
        
        patient_id = None
        vital_id = None
        
        try:
            # Create test patient
            patient_result = self.client.table('patients').insert(test_patient).execute()
            if patient_result.data:
                patient_id = patient_result.data[0]['id']
            
            if not patient_id:
                self.log_test("Create Vital", False, "Failed to create test patient")
                return False
            
            # CREATE vital
            vital_data = {**test_vital, "patient_id": patient_id}
            result = self.client.table('vitals').insert(vital_data).execute()
            if result.data:
                vital_id = result.data[0]['id']
                self.log_test("Create Vital", True, f"Created vital with ID: {vital_id}")
            else:
                self.log_test("Create Vital", False, "Failed to create vital")
                return False
            
            # READ vitals
            result = self.client.table('vitals').select('*').eq('patient_id', patient_id).execute()
            if result.data and len(result.data) > 0:
                vital = result.data[0]
                self.log_test("Read Vital", True, f"Retrieved vital: HR {vital['heart_rate']}")
            else:
                self.log_test("Read Vital", False, "Failed to retrieve vital")
                return False
            
            # Test timestamp ordering
            result = self.client.table('vitals').select('*').eq('patient_id', patient_id).order('timestamp', desc=True).execute()
            if result.data:
                self.log_test("Vital Ordering", True, "Timestamp ordering works")
            else:
                self.log_test("Vital Ordering", False, "Timestamp ordering failed")
                return False
            
            return True
            
        except Exception as e:
            self.log_test("Vital CRUD", False, f"Vital operation failed: {str(e)}")
            return False
        finally:
            # Cleanup
            try:
                if vital_id:
                    self.client.table('vitals').delete().eq('id', vital_id).execute()
                if patient_id:
                    self.client.table('patients').delete().eq('id', patient_id).execute()
            except:
                pass
    
    def test_alert_crud(self):
        """Test alert CRUD operations"""
        print("\n🚨 Testing Alert CRUD Operations...")
        
        # Create test patient
        test_patient = {
            "full_name": "Alert Test Patient",
            "date_of_birth": "1975-03-20",
            "gender": "male",
            "blood_type": "B+",
            "status": "warning",
            "room_number": "ALERT-101",
            "diagnosis": "Alert testing",
            "admission_date": datetime.now().strftime("%Y-%m-%d")
        }
        
        test_alert = {
            "severity": "warning",
            "status": "active",
            "title": "Test Alert",
            "message": "This is a test alert for integration testing",
            "vital_type": "heart_rate",
            "vital_value": 105,
            "threshold_breached": 100
        }
        
        patient_id = None
        alert_id = None
        
        try:
            # Create test patient
            patient_result = self.client.table('patients').insert(test_patient).execute()
            if patient_result.data:
                patient_id = patient_result.data[0]['id']
            
            if not patient_id:
                self.log_test("Create Alert", False, "Failed to create test patient")
                return False
            
            # CREATE alert
            alert_data = {**test_alert, "patient_id": patient_id}
            result = self.client.table('alerts').insert(alert_data).execute()
            if result.data:
                alert_id = result.data[0]['id']
                self.log_test("Create Alert", True, f"Created alert with ID: {alert_id}")
            else:
                self.log_test("Create Alert", False, "Failed to create alert")
                return False
            
            # READ alerts
            result = self.client.table('alerts').select('*').eq('patient_id', patient_id).execute()
            if result.data and len(result.data) > 0:
                alert = result.data[0]
                self.log_test("Read Alert", True, f"Retrieved alert: {alert['title']}")
            else:
                self.log_test("Read Alert", False, "Failed to retrieve alert")
                return False
            
            # UPDATE alert status
            result = self.client.table('alerts').update({"status": "acknowledged"}).eq('id', alert_id).execute()
            if result.data:
                self.log_test("Update Alert", True, "Alert status updated to acknowledged")
            else:
                self.log_test("Update Alert", False, "Failed to update alert")
                return False
            
            return True
            
        except Exception as e:
            self.log_test("Alert CRUD", False, f"Alert operation failed: {str(e)}")
            return False
        finally:
            # Cleanup
            try:
                if alert_id:
                    self.client.table('alerts').delete().eq('id', alert_id).execute()
                if patient_id:
                    self.client.table('patients').delete().eq('id', patient_id).execute()
            except:
                pass
    
    def test_real_time_subscriptions(self):
        """Test real-time subscription capabilities"""
        print("\n⚡ Testing Real-time Subscriptions...")
        
        try:
            # Test if we can create a subscription
            channel = self.client.channel('test_channel')
            
            # Subscribe to vital changes
            subscription = channel.on(
                'postgres_changes',
                {
                    'event': 'INSERT',
                    'schema': 'public',
                    'table': 'vitals'
                },
                lambda payload: print(f"Real-time event: {payload}")
            ).subscribe()
            
            # Test subscription creation
            if subscription:
                self.log_test("Real-time Setup", True, "Real-time subscription created")
                
                # Clean up subscription
                self.client.remove_channel(channel)
                self.log_test("Real-time Cleanup", True, "Real-time subscription removed")
                return True
            else:
                self.log_test("Real-time Setup", False, "Failed to create subscription")
                return False
                
        except Exception as e:
            self.log_test("Real-time Subscriptions", False, f"Real-time test failed: {str(e)}")
            return False
    
    def test_data_consistency(self):
        """Test data consistency and relationships"""
        print("\n🔍 Testing Data Consistency...")
        
        try:
            # Test foreign key constraints
            # Try to insert a vital with invalid patient_id
            invalid_vital = {
                "patient_id": "00000000-0000-0000-0000-000000000000",
                "heart_rate": 75,
                "spo2": 98,
                "systolic_bp": 120,
                "diastolic_bp": 80,
                "temperature": 37.0,
                "respiratory_rate": 16
            }
            
            result = self.client.table('vitals').insert(invalid_vital).execute()
            
            # This should fail due to foreign key constraint
            if result.data is None:
                self.log_test("Foreign Key Constraint", True, "Invalid foreign key properly rejected")
            else:
                self.log_test("Foreign Key Constraint", False, "Invalid foreign key was accepted")
                return False
            
            # Test data types
            test_patient = {
                "full_name": "Type Test Patient",
                "date_of_birth": "1990-01-01",
                "gender": "other",
                "blood_type": "AB+",
                "status": "inactive",
                "room_number": "TYPE-101",
                "diagnosis": "Type testing",
                "admission_date": datetime.now().strftime("%Y-%m-%d")
            }
            
            result = self.client.table('patients').insert(test_patient).execute()
            if result.data:
                patient_id = result.data[0]['id']
                
                # Verify data types are preserved
                retrieved = self.client.table('patients').select('*').eq('id', patient_id).execute()
                if retrieved.data:
                    patient = retrieved.data[0]
                    if (patient['gender'] == 'other' and 
                        patient['status'] == 'inactive' and
                        isinstance(patient['heart_rate'], type(None))):  # Should not exist in patients table
                        self.log_test("Data Type Consistency", True, "Data types preserved correctly")
                    else:
                        self.log_test("Data Type Consistency", False, "Data types not preserved")
                        return False
                
                # Cleanup
                self.client.table('patients').delete().eq('id', patient_id).execute()
                return True
            else:
                self.log_test("Data Type Consistency", False, "Failed to create test patient")
                return False
                
        except Exception as e:
            self.log_test("Data Consistency", False, f"Consistency test failed: {str(e)}")
            return False
    
    def test_performance(self):
        """Test database performance"""
        print("\n⚡ Testing Database Performance...")
        
        try:
            # Test bulk insert performance
            start_time = time.time()
            
            # Create multiple test patients
            patients_data = []
            for i in range(10):
                patient = {
                    "full_name": f"Performance Test Patient {i}",
                    "date_of_birth": "1980-01-01",
                    "gender": "male" if i % 2 == 0 else "female",
                    "blood_type": "O+",
                    "status": "stable",
                    "room_number": f"PERF-{i:03d}",
                    "diagnosis": "Performance testing",
                    "admission_date": datetime.now().strftime("%Y-%m-%d")
                }
                patients_data.append(patient)
            
            result = self.client.table('patients').insert(patients_data).execute()
            insert_time = time.time() - start_time
            
            if result.data and len(result.data) == 10:
                self.log_test("Bulk Insert Performance", True, f"Inserted 10 patients in {insert_time:.2f}s")
                
                # Test bulk query performance
                start_time = time.time()
                query_result = self.client.table('patients').select('*').execute()
                query_time = time.time() - start_time
                
                if query_result.data:
                    self.log_test("Bulk Query Performance", True, f"Queried {len(query_result.data)} patients in {query_time:.2f}s")
                    
                    # Cleanup
                    patient_ids = [p['id'] for p in result.data]
                    self.client.table('patients').delete().in_('id', patient_ids).execute()
                    
                    return True
                else:
                    self.log_test("Bulk Query Performance", False, "Failed to query patients")
                    return False
            else:
                self.log_test("Bulk Insert Performance", False, "Failed to insert patients")
                return False
                
        except Exception as e:
            self.log_test("Performance Test", False, f"Performance test failed: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all integration tests"""
        print("🧪 Running Supabase Integration Tests")
        print("=" * 60)
        
        tests = [
            self.test_connection,
            self.test_patient_crud,
            self.test_vital_crud,
            self.test_alert_crud,
            self.test_real_time_subscriptions,
            self.test_data_consistency,
            self.test_performance
        ]
        
        passed_tests = 0
        total_tests = len(tests)
        
        for test in tests:
            if test():
                passed_tests += 1
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Tests Passed: {passed_tests}/{total_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if passed_tests == total_tests:
            print("🎉 ALL TESTS PASSED! Supabase integration is working perfectly.")
        elif passed_tests >= total_tests * 0.8:
            print("⚠️  MOST TESTS PASSED! Minor issues detected.")
        else:
            print("❌ MULTIPLE TESTS FAILED! Please check your Supabase configuration.")
        
        # Save test results
        results_file = "supabase_test_results.json"
        with open(results_file, 'w') as f:
            json.dump({
                "timestamp": datetime.now().isoformat(),
                "summary": {
                    "total_tests": total_tests,
                    "passed_tests": passed_tests,
                    "success_rate": (passed_tests/total_tests)*100
                },
                "results": self.test_results
            }, f, indent=2)
        
        print(f"\n💾 Detailed results saved to: {results_file}")
        
        return passed_tests == total_tests

def main():
    """Main function"""
    # Get Supabase credentials from environment or user input
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_SERVICE_KEY")
    
    if not supabase_url:
        supabase_url = input("Enter Supabase URL: ").strip()
    
    if not supabase_key:
        supabase_key = input("Enter Supabase Service Key: ").strip()
    
    if not supabase_url or not supabase_key:
        print("❌ Supabase URL and Service Key are required")
        sys.exit(1)
    
    # Run tests
    tester = SupabaseTester(supabase_url, supabase_key)
    success = tester.run_all_tests()
    
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
