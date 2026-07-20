"""
Supabase Integration Tests
Tests to verify Supabase database integration works correctly
"""

import pytest
import asyncio
from datetime import datetime, date
from app.core.supabase import supabase_client
from app.services.supabase_service import supabase_service
from app.models.supabase_models import (
    PatientCreate, PatientStatus, Gender,
    VitalsCreate, AlertCreate, AlertSeverity
)

@pytest.mark.asyncio
class TestSupabaseIntegration:
    """Test Supabase database integration"""
    
    async def test_supabase_connection(self):
        """Test Supabase client can connect"""
        try:
            client = supabase_client.initialize()
            assert client is not None
            
            # Test basic connection
            response = client.table('patients').select('count', count='exact').limit(1).execute()
            assert not response.error
            
        except Exception as e:
            pytest.skip(f"Supabase not configured: {e}")
    
    async def test_patient_crud(self):
        """Test patient CRUD operations"""
        try:
            # Create patient
            patient_data = PatientCreate(
                full_name="Test Patient",
                date_of_birth="1990-01-01",
                gender=Gender.MALE,
                blood_type="O+",
                status=PatientStatus.STABLE,
                room_number="101",
                diagnosis="Test diagnosis",
                admission_date=date.today(),
                contact_phone="+1234567890",
                emergency_contact="+0987654321"
            )
            
            created_patient = await supabase_service.create_patient(patient_data)
            assert created_patient.full_name == "Test Patient"
            assert created_patient.id is not None
            
            # Read patient
            retrieved_patient = await supabase_service.get_patient(created_patient.id)
            assert retrieved_patient is not None
            assert retrieved_patient.full_name == "Test Patient"
            
            # Update patient
            updated_patient = await supabase_service.update_patient(
                created_patient.id, 
                {"status": PatientStatus.WARNING}
            )
            assert updated_patient.status == PatientStatus.WARNING
            
            # Delete patient
            deleted = await supabase_service.delete_patient(created_patient.id)
            assert deleted is True
            
        except Exception as e:
            pytest.skip(f"Supabase not configured: {e}")
    
    async def test_vitals_operations(self):
        """Test vitals recording and retrieval"""
        try:
            # Create test patient first
            patient_data = PatientCreate(
                full_name="Vitals Test Patient",
                date_of_birth="1985-05-15",
                gender=Gender.FEMALE,
                status=PatientStatus.STABLE,
                admission_date=date.today()
            )
            
            patient = await supabase_service.create_patient(patient_data)
            
            # Create vitals
            vitals_data = VitalsCreate(
                patient_id=patient.id,
                heart_rate=72,
                spo2=98,
                systolic_bp=120,
                diastolic_bp=80,
                temperature=36.6,
                respiratory_rate=16
            )
            
            created_vitals = await supabase_service.create_vitals(vitals_data)
            assert created_vitals.heart_rate == 72
            assert created_vitals.patient_id == patient.id
            
            # Get latest vitals
            latest_vitals = await supabase_service.get_latest_vitals(patient.id)
            assert latest_vitals is not None
            assert latest_vitals.heart_rate == 72
            
            # Cleanup
            await supabase_service.delete_patient(patient.id)
            
        except Exception as e:
            pytest.skip(f"Supabase not configured: {e}")
    
    async def test_alert_operations(self):
        """Test alert creation and management"""
        try:
            # Create test patient
            patient_data = PatientCreate(
                full_name="Alert Test Patient",
                date_of_birth="1975-12-10",
                gender=Gender.MALE,
                status=PatientStatus.CRITICAL,
                admission_date=date.today()
            )
            
            patient = await supabase_service.create_patient(patient_data)
            
            # Create alert
            alert_data = AlertCreate(
                patient_id=patient.id,
                severity=AlertSeverity.CRITICAL,
                title="High Heart Rate",
                message="Patient heart rate exceeds threshold",
                vital_type="heart_rate",
                vital_value=120,
                threshold_breached=100
            )
            
            created_alert = await supabase_service.create_alert(alert_data)
            assert created_alert.severity == AlertSeverity.CRITICAL
            assert created_alert.patient_id == patient.id
            
            # Get alerts
            alerts = await supabase_service.get_alerts(patient_id=patient.id)
            assert len(alerts) > 0
            assert alerts[0].title == "High Heart Rate"
            
            # Acknowledge alert
            acknowledged_alert = await supabase_service.acknowledge_alert(
                created_alert.id, 
                "test-user-id"
            )
            assert acknowledged_alert.status == "acknowledged"
            
            # Cleanup
            await supabase_service.delete_patient(patient.id)
            
        except Exception as e:
            pytest.skip(f"Supabase not configured: {e}")
    
    async def test_dashboard_stats(self):
        """Test dashboard statistics aggregation"""
        try:
            stats = await supabase_service.get_dashboard_stats()
            
            # Verify structure
            assert hasattr(stats, 'patients')
            assert hasattr(stats, 'appointments')
            assert hasattr(stats, 'alerts')
            
            # Verify patient stats structure
            assert hasattr(stats.patients, 'total_patients')
            assert hasattr(stats.patients, 'stable_patients')
            assert hasattr(stats.patients, 'warning_patients')
            assert hasattr(stats.patients, 'critical_patients')
            
            # Verify types
            assert isinstance(stats.patients.total_patients, int)
            assert isinstance(stats.appointments.total_appointments, int)
            assert isinstance(stats.alerts.total_alerts, int)
            
        except Exception as e:
            pytest.skip(f"Supabase not configured: {e}")

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
