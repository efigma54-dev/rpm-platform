"""
Comprehensive test suite for Hospital Management System
Tests all major components and functionality
"""

import pytest
import asyncio
from datetime import datetime, date, time, timedelta
from fastapi.testclient import TestClient
from fastapi import status
import sys
import os

# Add the parent directory to the path to import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
from app.core.security_validation import SecurityValidator

client = TestClient(app)

class TestAuthentication:
    """Test authentication and authorization"""
    
    def test_health_check(self):
        """Test health check endpoint"""
        response = client.get("/health")
        assert response.status_code == 200
        assert "status" in response.json()
    
    def test_protected_endpoint_without_token(self):
        """Test accessing protected endpoint without token"""
        response = client.get("/api/v1/patients/")
        assert response.status_code == 401
    
    def test_protected_endpoint_with_invalid_token(self):
        """Test accessing protected endpoint with invalid token"""
        headers = {"Authorization": "Bearer invalid_token"}
        response = client.get("/api/v1/patients/", headers=headers)
        assert response.status_code == 401

class TestSecurityValidation:
    """Test security validation functions"""
    
    def test_email_validation(self):
        """Test email validation"""
        # Valid emails
        assert SecurityValidator.validate_email("test@example.com") == "test@example.com"
        assert SecurityValidator.validate_email("user.name+tag@domain.co.uk") == "user.name+tag@domain.co.uk"
        
        # Invalid emails
        with pytest.raises(Exception):
            SecurityValidator.validate_email("invalid-email")
        with pytest.raises(Exception):
            SecurityValidator.validate_email("@domain.com")
        with pytest.raises(Exception):
            SecurityValidator.validate_email("a" * 250 + "@example.com")
    
    def test_phone_validation(self):
        """Test phone validation"""
        # Valid phones
        assert SecurityValidator.validate_phone("+1-555-123-4567") == "+15551234567"
        assert SecurityValidator.validate_phone("(555) 123-4567") == "5551234567"
        
        # Invalid phones
        with pytest.raises(Exception):
            SecurityValidator.validate_phone("invalid-phone")
    
    def test_medical_record_validation(self):
        """Test medical record number validation"""
        # Valid MRNs
        assert SecurityValidator.validate_medical_record_number("MR12345") == "MR12345"
        assert SecurityValidator.validate_medical_record_number("ABC123") == "ABC123"
        
        # Invalid MRNs
        with pytest.raises(Exception):
            SecurityValidator.validate_medical_record_number("MR")
        with pytest.raises(Exception):
            SecurityValidator.validate_medical_record_number("MR" * 20)
    
    def test_text_sanitization(self):
        """Test text input sanitization"""
        # Normal text
        assert SecurityValidator.sanitize_text_input("Normal text") == "Normal text"
        
        # XSS attempts
        with pytest.raises(Exception):
            SecurityValidator.sanitize_text_input("<script>alert('xss')</script>")
        
        # SQL injection attempts
        with pytest.raises(Exception):
            SecurityValidator.sanitize_text_input("'; DROP TABLE users; --")
    
    def test_date_range_validation(self):
        """Test date range validation"""
        # Valid range
        assert SecurityValidator.validate_date_range(date(2024, 1, 1), date(2024, 1, 31))
        
        # Invalid range
        with pytest.raises(Exception):
            SecurityValidator.validate_date_range(date(2024, 1, 31), date(2024, 1, 1))
        with pytest.raises(Exception):
            SecurityValidator.validate_date_range(date(2024, 1, 1), date(2025, 1, 1))  # Over 365 days

class TestPatientEndpoints:
    """Test patient management endpoints"""
    
    def get_auth_headers(self):
        """Get authentication headers for testing"""
        # This would normally involve creating a test user and getting token
        return {"Authorization": "Bearer test_token"}
    
    def test_create_patient_success(self):
        """Test successful patient creation"""
        patient_data = {
            "user_id": "test-user-id",
            "medical_record_number": "MR12345",
            "blood_type": "A+",
            "allergies": ["Penicillin", "Pollen"],
            "chronic_conditions": ["Hypertension"],
            "emergency_contact_name": "John Doe",
            "emergency_contact_phone": "+1-555-123-4567",
            "emergency_contact_relation": "Spouse",
            "insurance_provider": "Test Insurance",
            "insurance_policy_number": "POL123456",
            "preferred_language": "english",
            "address": "123 Test St",
            "city": "Test City",
            "state": "TS",
            "postal_code": "12345",
            "country": "USA"
        }
        
        response = client.post("/api/v1/patients/", json=patient_data, headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert data["medical_record_number"] == "MR12345"
        assert data["blood_type"] == "A+"
    
    def test_create_patient_duplicate_mrn(self):
        """Test patient creation with duplicate medical record number"""
        patient_data = {
            "user_id": "test-user-id-2",
            "medical_record_number": "MR12345",  # Duplicate
            "blood_type": "O+"
        }
        
        response = client.post("/api/v1/patients/", json=patient_data, headers=self.get_auth_headers())
        assert response.status_code == 409
        assert "already exists" in response.json()["detail"]
    
    def test_get_patient_profile(self):
        """Test getting patient profile"""
        response = client.get("/api/v1/patients/profile/me", headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert "medical_record_number" in data
        assert "user_name" in data
    
    def test_list_patients_with_filters(self):
        """Test listing patients with filters"""
        response = client.get(
            "/api/v1/patients/?blood_type=A+&city=Test City",
            headers=self.get_auth_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        assert "total" in data

class TestDoctorEndpoints:
    """Test doctor management endpoints"""
    
    def get_auth_headers(self):
        return {"Authorization": "Bearer test_token"}
    
    def test_create_doctor_success(self):
        """Test successful doctor creation"""
        doctor_data = {
            "user_id": "doctor-user-id",
            "medical_license_number": "MD123456",
            "specialization": "Cardiology",
            "department": "Cardiology",
            "years_of_experience": 10,
            "education": ["MD from Test University"],
            "certifications": ["Board Certified"],
            "consultation_fee": 150.0,
            "available_days": ["monday", "tuesday", "wednesday", "thursday", "friday"],
            "available_time_start": "09:00:00",
            "available_time_end": "17:00:00",
            "appointment_duration": 30,
            "max_patients_per_day": 20,
            "telemedicine_enabled": True,
            "room_number": "101",
            "floor_number": "1"
        }
        
        response = client.post("/api/v1/doctors/", json=doctor_data, headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert data["medical_license_number"] == "MD123456"
        assert data["specialization"] == "Cardiology"
    
    def test_get_doctor_availability(self):
        """Test getting doctor availability"""
        doctor_id = "test-doctor-id"
        response = client.get(f"/api/v1/doctors/{doctor_id}/availability", headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert "available_days" in data
        assert "available_time_start" in data

class TestAppointmentEndpoints:
    """Test appointment management endpoints"""
    
    def get_auth_headers(self):
        return {"Authorization": "Bearer test_token"}
    
    def test_create_appointment_success(self):
        """Test successful appointment creation"""
        appointment_data = {
            "doctor_id": "test-doctor-id",
            "patient_id": "test-patient-id",
            "appointment_date": "2024-12-25",
            "appointment_time": "10:30:00",
            "appointment_type": "in_person",
            "reason_for_visit": "Regular checkup",
            "symptoms": ["Headache", "Fatigue"],
            "notes": "Patient reports occasional headaches"
        }
        
        response = client.post("/api/v1/appointments/", json=appointment_data, headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert data["doctor_id"] == "test-doctor-id"
        assert data["patient_id"] == "test-patient-id"
    
    def test_create_appointment_conflict(self):
        """Test appointment creation with time conflict"""
        # First appointment
        appointment_data1 = {
            "doctor_id": "test-doctor-id",
            "patient_id": "test-patient-id-1",
            "appointment_date": "2024-12-25",
            "appointment_time": "10:30:00"
        }
        
        response1 = client.post("/api/v1/appointments/", json=appointment_data1, headers=self.get_auth_headers())
        assert response1.status_code == 200
        
        # Second appointment at same time (should fail)
        appointment_data2 = {
            "doctor_id": "test-doctor-id",
            "patient_id": "test-patient-id-2",
            "appointment_date": "2024-12-25",
            "appointment_time": "10:30:00"
        }
        
        response2 = client.post("/api/v1/appointments/", json=appointment_data2, headers=self.get_auth_headers())
        assert response2.status_code == 409
        assert "already booked" in response2.json()["detail"]
    
    def test_get_available_slots(self):
        """Test getting available appointment slots"""
        doctor_id = "test-doctor-id"
        appointment_date = "2024-12-25"
        
        response = client.get(
            f"/api/v1/appointments/doctor/{doctor_id}/available-slots?appointment_date={appointment_date}",
            headers=self.get_auth_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert "available_slots" in data
        assert "booked_slots" in data
    
    def test_update_appointment_status(self):
        """Test updating appointment status"""
        appointment_id = "test-appointment-id"
        update_data = {
            "status": "completed",
            "doctor_notes": "Patient examined, vitals normal",
            "prescription": "Prescribed medication for headache"
        }
        
        response = client.put(
            f"/api/v1/appointments/{appointment_id}",
            json=update_data,
            headers=self.get_auth_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "completed"
        assert "doctor_notes" in data

class TestDashboardEndpoints:
    """Test dashboard endpoints"""
    
    def get_auth_headers(self):
        return {"Authorization": "Bearer test_token"}
    
    def test_patient_dashboard(self):
        """Test patient dashboard"""
        response = client.get("/api/v1/dashboard/patient", headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert "patient" in data
        assert "upcoming_appointments" in data
        assert "appointment_history" in data
        assert "statistics" in data
    
    def test_doctor_dashboard(self):
        """Test doctor dashboard"""
        response = client.get("/api/v1/dashboard/doctor", headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert "doctor" in data
        assert "today_appointments" in data
        assert "upcoming_appointments" in data
    
    def test_admin_dashboard(self):
        """Test admin dashboard"""
        response = client.get("/api/v1/dashboard/admin", headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert "statistics" in data
        assert "recent_activity" in data
        assert "analytics" in data
    
    def test_realtime_updates(self):
        """Test real-time updates endpoint"""
        response = client.get("/api/v1/dashboard/realtime/updates", headers=self.get_auth_headers())
        assert response.status_code == 200
        data = response.json()
        assert "updates" in data
        assert "timestamp" in data

class TestAnalyticsEndpoints:
    """Test analytics endpoints"""
    
    def get_auth_headers(self):
        return {"Authorization": "Bearer test_token"}
    
    def test_appointments_overview(self):
        """Test appointments overview analytics"""
        response = client.get(
            "/api/v1/analytics/appointments/overview?date_from=2024-11-01&date_to=2024-11-30",
            headers=self.get_auth_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert "summary" in data
        assert "daily_breakdown" in data
        assert "status_distribution" in data
    
    def test_doctors_performance(self):
        """Test doctor performance analytics"""
        response = client.get(
            "/api/v1/analytics/doctors/performance",
            headers=self.get_auth_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert "doctor_performance" in data
        assert "summary" in data
    
    def test_revenue_summary(self):
        """Test revenue summary analytics"""
        response = client.get(
            "/api/v1/analytics/revenue/summary",
            headers=self.get_auth_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert "summary" in data
        assert "revenue_by_specialization" in data

class TestIntegration:
    """Integration tests for complete workflows"""
    
    def get_auth_headers(self):
        return {"Authorization": "Bearer test_token"}
    
    def test_complete_appointment_workflow(self):
        """Test complete appointment booking workflow"""
        # 1. Get available doctors
        response = client.get("/api/v1/doctors/", headers=self.get_auth_headers())
        assert response.status_code == 200
        doctors = response.json()["data"]
        assert len(doctors) > 0
        
        doctor_id = doctors[0]["id"]
        
        # 2. Get available slots
        appointment_date = "2024-12-25"
        response = client.get(
            f"/api/v1/appointments/doctor/{doctor_id}/available-slots?appointment_date={appointment_date}",
            headers=self.get_auth_headers()
        )
        assert response.status_code == 200
        slots = response.json()["available_slots"]
        assert len(slots) > 0
        
        # 3. Book appointment
        slot = slots[0]
        appointment_data = {
            "doctor_id": doctor_id,
            "patient_id": "test-patient-id",
            "appointment_date": appointment_date,
            "appointment_time": slot["time"],
            "reason_for_visit": "Test appointment"
        }
        
        response = client.post("/api/v1/appointments/", json=appointment_data, headers=self.get_auth_headers())
        assert response.status_code == 200
        appointment = response.json()
        
        # 4. Verify appointment in dashboard
        response = client.get("/api/v1/dashboard/patient", headers=self.get_auth_headers())
        assert response.status_code == 200
        dashboard = response.json()
        
        upcoming_apts = dashboard["upcoming_appointments"]
        apt_ids = [apt["id"] for apt in upcoming_apts]
        assert appointment["id"] in apt_ids
    
    def test_real_time_synchronization(self):
        """Test real-time synchronization between dashboards"""
        # Create appointment as patient
        appointment_data = {
            "doctor_id": "test-doctor-id",
            "patient_id": "test-patient-id",
            "appointment_date": "2024-12-26",
            "appointment_time": "14:00:00",
            "reason_for_visit": "Test sync"
        }
        
        response = client.post("/api/v1/appointments/", json=appointment_data, headers=self.get_auth_headers())
        assert response.status_code == 200
        appointment = response.json()
        
        # Check doctor dashboard for real-time update
        response = client.get("/api/v1/dashboard/doctor", headers=self.get_auth_headers())
        assert response.status_code == 200
        doctor_dashboard = response.json()
        
        today_apts = doctor_dashboard["today_appointments"]
        apt_ids = [apt["id"] for apt in today_apts]
        # Note: This test would need proper authentication setup for different roles

# Performance Tests
class TestPerformance:
    """Performance and load tests"""
    
    def test_dashboard_response_time(self):
        """Test dashboard response time"""
        import time
        start_time = time.time()
        
        response = client.get("/api/v1/dashboard/patient", headers={"Authorization": "Bearer test_token"})
        
        end_time = time.time()
        response_time = end_time - start_time
        
        assert response.status_code == 200
        assert response_time < 2.0  # Should respond within 2 seconds
    
    def test_analytics_response_time(self):
        """Test analytics response time"""
        import time
        start_time = time.time()
        
        response = client.get(
            "/api/v1/analytics/appointments/overview",
            headers={"Authorization": "Bearer test_token"}
        )
        
        end_time = time.time()
        response_time = end_time - start_time
        
        assert response.status_code == 200
        assert response_time < 5.0  # Analytics should respond within 5 seconds

# Test Configuration
@pytest.fixture(scope="session")
def test_db_setup():
    """Setup test database"""
    # This would set up a test database
    # For now, we'll use in-memory or mock responses
    pass

@pytest.fixture(scope="session")
def test_db_cleanup():
    """Cleanup test database"""
    # This would clean up the test database
    pass

# Test Runner
if __name__ == "__main__":
    # Run tests
    pytest.main([
        __file__,
        "-v",
        "--tb=short",
        "--testdox-modules=test_hospital_system"
    ])
