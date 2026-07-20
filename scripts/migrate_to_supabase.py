#!/usr/bin/env python3
"""
Data Migration Script - Migrate from existing mock data to Supabase
This script migrates data from the existing SQLite database to Supabase
"""

import asyncio
import json
import sqlite3
from datetime import datetime, date
from typing import List, Dict, Any, Optional
import os
import sys
from pathlib import Path

# Add the backend directory to the path
sys.path.append(str(Path(__file__).parent.parent / "backend"))

from app.core.supabase import supabase_client
from app.models.supabase_models import (
    PatientCreate, PatientStatus, Gender,
    DoctorCreate, DoctorStatus, Gender as DoctorGender,
    AppointmentCreate, AppointmentStatus,
    VitalsCreate, AlertCreate, AlertSeverity
)

class DataMigrator:
    def __init__(self, sqlite_db_path: str):
        self.sqlite_db_path = sqlite_db_path
        self.supabase = supabase_client.initialize()
        self.migration_log = []
        
    def log(self, message: str, level: str = "INFO"):
        """Log migration messages"""
        timestamp = datetime.now().isoformat()
        log_entry = f"[{timestamp}] {level}: {message}"
        self.migration_log.append(log_entry)
        print(log_entry)
        
    async def test_supabase_connection(self) -> bool:
        """Test Supabase connection"""
        try:
            # Test basic connection
            response = self.supabase.table('patients').select('count', count='exact').limit(1).execute()
            if response.error:
                self.log(f"Supabase connection failed: {response.error}", "ERROR")
                return False
            self.log("Supabase connection successful")
            return True
        except Exception as e:
            self.log(f"Supabase connection error: {str(e)}", "ERROR")
            return False
    
    def get_sqlite_connection(self) -> sqlite3.Connection:
        """Get SQLite connection"""
        try:
            conn = sqlite3.connect(self.sqlite_db_path)
            conn.row_factory = sqlite3.Row
            return conn
        except Exception as e:
            self.log(f"SQLite connection error: {str(e)}", "ERROR")
            raise
    
    async def migrate_patients(self, conn: sqlite3.Connection) -> List[str]:
        """Migrate patients from SQLite to Supabase"""
        self.log("Starting patient migration...")
        migrated_ids = []
        
        try:
            cursor = conn.execute("""
                SELECT * FROM patients
                ORDER BY created_at ASC
            """)
            
            patients = cursor.fetchall()
            self.log(f"Found {len(patients)} patients to migrate")
            
            for patient_row in patients:
                try:
                    # Convert SQLite row to Supabase patient
                    patient_data = PatientCreate(
                        full_name=patient_row['full_name'],
                        date_of_birth=patient_row['date_of_birth'],
                        gender=self._convert_gender(patient_row['gender']),
                        blood_type=patient_row.get('blood_type'),
                        status=self._convert_patient_status(patient_row['status']),
                        room_number=patient_row.get('room_number'),
                        diagnosis=patient_row.get('diagnosis'),
                        admission_date=patient_row['admission_date'],
                        contact_phone=patient_row.get('contact_phone'),
                        emergency_contact=patient_row.get('emergency_contact')
                    )
                    
                    # Insert into Supabase
                    result = self.supabase.table('patients').insert(patient_data.dict()).execute()
                    
                    if result.error:
                        self.log(f"Failed to migrate patient {patient_row['full_name']}: {result.error}", "ERROR")
                        continue
                    
                    migrated_ids.append(result.data[0]['id'])
                    self.log(f"Migrated patient: {patient_row['full_name']} -> {result.data[0]['id']}")
                    
                except Exception as e:
                    self.log(f"Error migrating patient {patient_row.get('full_name', 'unknown')}: {str(e)}", "ERROR")
                    continue
            
            self.log(f"Successfully migrated {len(migrated_ids)} patients")
            return migrated_ids
            
        except Exception as e:
            self.log(f"Patient migration failed: {str(e)}", "ERROR")
            return []
    
    async def migrate_doctors(self, conn: sqlite3.Connection) -> List[str]:
        """Migrate doctors from SQLite to Supabase"""
        self.log("Starting doctor migration...")
        migrated_ids = []
        
        try:
            cursor = conn.execute("""
                SELECT * FROM doctors
                ORDER BY created_at ASC
            """)
            
            doctors = cursor.fetchall()
            self.log(f"Found {len(doctors)} doctors to migrate")
            
            for doctor_row in doctors:
                try:
                    # Convert SQLite row to Supabase doctor
                    doctor_data = DoctorCreate(
                        full_name=doctor_row['full_name'],
                        email=doctor_row['email'],
                        phone=doctor_row.get('phone'),
                        specialization=doctor_row.get('specialization'),
                        license_number=doctor_row.get('license_number'),
                        status=DoctorStatus.ACTIVE,  # Default to active
                        department=doctor_row.get('department'),
                        years_of_experience=doctor_row.get('years_of_experience')
                    )
                    
                    # Insert into Supabase
                    result = self.supabase.table('doctors').insert(doctor_data.dict()).execute()
                    
                    if result.error:
                        self.log(f"Failed to migrate doctor {doctor_row['full_name']}: {result.error}", "ERROR")
                        continue
                    
                    migrated_ids.append(result.data[0]['id'])
                    self.log(f"Migrated doctor: {doctor_row['full_name']} -> {result.data[0]['id']}")
                    
                except Exception as e:
                    self.log(f"Error migrating doctor {doctor_row.get('full_name', 'unknown')}: {str(e)}", "ERROR")
                    continue
            
            self.log(f"Successfully migrated {len(migrated_ids)} doctors")
            return migrated_ids
            
        except Exception as e:
            self.log(f"Doctor migration failed: {str(e)}", "ERROR")
            return []
    
    async def migrate_appointments(self, conn: sqlite3.Connection, patient_id_map: Dict[str, str], doctor_id_map: Dict[str, str]) -> List[str]:
        """Migrate appointments from SQLite to Supabase"""
        self.log("Starting appointment migration...")
        migrated_ids = []
        
        try:
            cursor = conn.execute("""
                SELECT * FROM appointments
                ORDER BY appointment_date ASC
            """)
            
            appointments = cursor.fetchall()
            self.log(f"Found {len(appointments)} appointments to migrate")
            
            for appointment_row in appointments:
                try:
                    # Map old IDs to new Supabase IDs
                    old_patient_id = str(appointment_row['patient_id'])
                    old_doctor_id = str(appointment_row['doctor_id'])
                    
                    new_patient_id = patient_id_map.get(old_patient_id)
                    new_doctor_id = doctor_id_map.get(old_doctor_id)
                    
                    if not new_patient_id or not new_doctor_id:
                        self.log(f"Skipping appointment - missing patient or doctor mapping", "WARNING")
                        continue
                    
                    # Convert SQLite row to Supabase appointment
                    appointment_data = AppointmentCreate(
                        patient_id=new_patient_id,
                        doctor_id=new_doctor_id,
                        appointment_date=appointment_row['appointment_date'],
                        appointment_time=appointment_row.get('appointment_time'),
                        status=self._convert_appointment_status(appointment_row['status']),
                        notes=appointment_row.get('notes'),
                        duration_minutes=appointment_row.get('duration_minutes', 30)
                    )
                    
                    # Insert into Supabase
                    result = self.supabase.table('appointments').insert(appointment_data.dict()).execute()
                    
                    if result.error:
                        self.log(f"Failed to migrate appointment {appointment_row.get('id', 'unknown')}: {result.error}", "ERROR")
                        continue
                    
                    migrated_ids.append(result.data[0]['id'])
                    self.log(f"Migrated appointment: {appointment_row.get('id', 'unknown')} -> {result.data[0]['id']}")
                    
                except Exception as e:
                    self.log(f"Error migrating appointment {appointment_row.get('id', 'unknown')}: {str(e)}", "ERROR")
                    continue
            
            self.log(f"Successfully migrated {len(migrated_ids)} appointments")
            return migrated_ids
            
        except Exception as e:
            self.log(f"Appointment migration failed: {str(e)}", "ERROR")
            return []
    
    async def migrate_vitals(self, conn: sqlite3.Connection, patient_id_map: Dict[str, str]) -> List[str]:
        """Migrate vitals from SQLite to Supabase"""
        self.log("Starting vitals migration...")
        migrated_ids = []
        
        try:
            cursor = conn.execute("""
                SELECT * FROM vitals
                ORDER BY timestamp ASC
            """)
            
            vitals = cursor.fetchall()
            self.log(f"Found {len(vitals)} vitals records to migrate")
            
            for vital_row in vitals:
                try:
                    # Map old patient ID to new Supabase ID
                    old_patient_id = str(vital_row['patient_id'])
                    new_patient_id = patient_id_map.get(old_patient_id)
                    
                    if not new_patient_id:
                        self.log(f"Skipping vitals record - missing patient mapping", "WARNING")
                        continue
                    
                    # Convert SQLite row to Supabase vitals
                    vitals_data = VitalsCreate(
                        patient_id=new_patient_id,
                        heart_rate=vital_row['heart_rate'],
                        spo2=vital_row['spo2'],
                        systolic_bp=vital_row['systolic_bp'],
                        diastolic_bp=vital_row['diastolic_bp'],
                        temperature=vital_row['temperature'],
                        respiratory_rate=vital_row['respiratory_rate'],
                        timestamp=vital_row['timestamp']
                    )
                    
                    # Insert into Supabase
                    result = self.supabase.table('vitals').insert(vitals_data.dict()).execute()
                    
                    if result.error:
                        self.log(f"Failed to migrate vitals {vital_row.get('id', 'unknown')}: {result.error}", "ERROR")
                        continue
                    
                    migrated_ids.append(result.data[0]['id'])
                    self.log(f"Migrated vitals: {vital_row.get('id', 'unknown')} -> {result.data[0]['id']}")
                    
                except Exception as e:
                    self.log(f"Error migrating vitals {vital_row.get('id', 'unknown')}: {str(e)}", "ERROR")
                    continue
            
            self.log(f"Successfully migrated {len(migrated_ids)} vitals records")
            return migrated_ids
            
        except Exception as e:
            self.log(f"Vitals migration failed: {str(e)}", "ERROR")
            return []
    
    async def migrate_alerts(self, conn: sqlite3.Connection, patient_id_map: Dict[str, str]) -> List[str]:
        """Migrate alerts from SQLite to Supabase"""
        self.log("Starting alerts migration...")
        migrated_ids = []
        
        try:
            cursor = conn.execute("""
                SELECT * FROM alerts
                ORDER BY created_at ASC
            """)
            
            alerts = cursor.fetchall()
            self.log(f"Found {len(alerts)} alerts to migrate")
            
            for alert_row in alerts:
                try:
                    # Map old patient ID to new Supabase ID
                    old_patient_id = str(alert_row['patient_id'])
                    new_patient_id = patient_id_map.get(old_patient_id)
                    
                    if not new_patient_id:
                        self.log(f"Skipping alert - missing patient mapping", "WARNING")
                        continue
                    
                    # Convert SQLite row to Supabase alert
                    alert_data = AlertCreate(
                        patient_id=new_patient_id,
                        severity=self._convert_alert_severity(alert_row['severity']),
                        title=alert_row['title'],
                        message=alert_row['message'],
                        vital_type=alert_row.get('vital_type'),
                        vital_value=alert_row.get('vital_value'),
                        threshold_breached=alert_row.get('threshold_breached')
                    )
                    
                    # Insert into Supabase
                    result = self.supabase.table('alerts').insert(alert_data.dict()).execute()
                    
                    if result.error:
                        self.log(f"Failed to migrate alert {alert_row.get('id', 'unknown')}: {result.error}", "ERROR")
                        continue
                    
                    migrated_ids.append(result.data[0]['id'])
                    self.log(f"Migrated alert: {alert_row.get('id', 'unknown')} -> {result.data[0]['id']}")
                    
                except Exception as e:
                    self.log(f"Error migrating alert {alert_row.get('id', 'unknown')}: {str(e)}", "ERROR")
                    continue
            
            self.log(f"Successfully migrated {len(migrated_ids)} alerts")
            return migrated_ids
            
        except Exception as e:
            self.log(f"Alerts migration failed: {str(e)}", "ERROR")
            return []
    
    def _convert_gender(self, gender: str) -> Gender:
        """Convert gender string to enum"""
        gender_map = {
            'male': Gender.MALE,
            'female': Gender.FEMALE,
            'other': Gender.OTHER
        }
        return gender_map.get(gender.lower(), Gender.OTHER)
    
    def _convert_patient_status(self, status: str) -> PatientStatus:
        """Convert patient status string to enum"""
        status_map = {
            'stable': PatientStatus.STABLE,
            'warning': PatientStatus.WARNING,
            'critical': PatientStatus.CRITICAL,
            'inactive': PatientStatus.INACTIVE
        }
        return status_map.get(status.lower(), PatientStatus.STABLE)
    
    def _convert_appointment_status(self, status: str) -> AppointmentStatus:
        """Convert appointment status string to enum"""
        status_map = {
            'pending': AppointmentStatus.PENDING,
            'confirmed': AppointmentStatus.CONFIRMED,
            'completed': AppointmentStatus.COMPLETED,
            'cancelled': AppointmentStatus.CANCELLED
        }
        return status_map.get(status.lower(), AppointmentStatus.PENDING)
    
    def _convert_alert_severity(self, severity: str) -> AlertSeverity:
        """Convert alert severity string to enum"""
        severity_map = {
            'critical': AlertSeverity.CRITICAL,
            'warning': AlertSeverity.WARNING,
            'info': AlertSeverity.INFO
        }
        return severity_map.get(severity.lower(), AlertSeverity.INFO)
    
    async def run_migration(self) -> bool:
        """Run the complete migration process"""
        self.log("Starting data migration from SQLite to Supabase...")
        
        # Test Supabase connection
        if not await self.test_supabase_connection():
            return False
        
        # Get SQLite connection
        try:
            conn = self.get_sqlite_connection()
        except Exception:
            return False
        
        try:
            # Migration order: patients -> doctors -> appointments -> vitals -> alerts
            patient_id_map = {}
            doctor_id_map = {}
            
            # Step 1: Migrate patients
            patient_ids = await self.migrate_patients(conn)
            # Create ID mapping (old SQLite ID -> new Supabase ID)
            cursor = conn.execute("SELECT id FROM patients ORDER BY id ASC")
            old_patient_ids = [str(row['id']) for row in cursor.fetchall()]
            for old_id, new_id in zip(old_patient_ids, patient_ids):
                patient_id_map[old_id] = new_id
            
            # Step 2: Migrate doctors
            doctor_ids = await self.migrate_doctors(conn)
            # Create ID mapping
            cursor = conn.execute("SELECT id FROM doctors ORDER BY id ASC")
            old_doctor_ids = [str(row['id']) for row in cursor.fetchall()]
            for old_id, new_id in zip(old_doctor_ids, doctor_ids):
                doctor_id_map[old_id] = new_id
            
            # Step 3: Migrate appointments
            await self.migrate_appointments(conn, patient_id_map, doctor_id_map)
            
            # Step 4: Migrate vitals
            await self.migrate_vitals(conn, patient_id_map)
            
            # Step 5: Migrate alerts
            await self.migrate_alerts(conn, patient_id_map)
            
            self.log("Migration completed successfully!")
            return True
            
        except Exception as e:
            self.log(f"Migration failed: {str(e)}", "ERROR")
            return False
        finally:
            conn.close()
    
    def save_migration_log(self, filename: str = "migration_log.txt"):
        """Save migration log to file"""
        with open(filename, 'w') as f:
            f.write('\n'.join(self.migration_log))
        self.log(f"Migration log saved to {filename}")

async def main():
    """Main migration function"""
    # Configuration
    sqlite_db_path = os.path.join(os.path.dirname(__file__), "..", "backend", "data", "hospital_management.db")
    
    if not os.path.exists(sqlite_db_path):
        print(f"SQLite database not found at: {sqlite_db_path}")
        print("Please ensure the SQLite database exists before running migration.")
        return False
    
    # Check environment variables
    if not os.getenv('SUPABASE_URL') or not os.getenv('SUPABASE_SERVICE_ROLE_KEY'):
        print("Missing Supabase environment variables. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")
        return False
    
    # Run migration
    migrator = DataMigrator(sqlite_db_path)
    success = await migrator.run_migration()
    
    # Save migration log
    migrator.save_migration_log()
    
    return success

if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
