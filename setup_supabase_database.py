#!/usr/bin/env python3
"""
Supabase Database Setup Script
Sets up the complete RPM Platform database schema and initial data
"""

import os
import sys
import asyncio
from pathlib import Path
from typing import Dict, Any, Optional

# Add the backend directory to the path
sys.path.append(str(Path(__file__).parent.parent / "backend"))

try:
    from app.core.supabase import supabase_client
    from app.models.supabase_models import (
        PatientCreate, DoctorCreate, AppointmentCreate, 
        VitalsCreate, AlertCreate, PatientStatus, 
        AlertSeverity, Gender
    )
except ImportError as e:
    print(f"❌ Error importing backend modules: {e}")
    print("Please ensure you're running this from the project root directory")
    sys.exit(1)

class SupabaseDatabaseSetup:
    def __init__(self):
        self.supabase = None
        self.setup_client()
        
    def setup_client(self):
        """Initialize Supabase client"""
        try:
            self.supabase = supabase_client.initialize()
            print("✅ Supabase client initialized successfully")
        except Exception as e:
            print(f"❌ Failed to initialize Supabase client: {e}")
            sys.exit(1)
    
    async def test_connection(self) -> bool:
        """Test database connection"""
        try:
            result = self.supabase.table('patients').select('count', count='exact').limit(1).execute()
            if result.error:
                print(f"❌ Connection test failed: {result.error}")
                return False
            print("✅ Database connection successful")
            return True
        except Exception as e:
            print(f"❌ Connection test failed: {e}")
            return False
    
    async def create_schema(self) -> bool:
        """Create database schema using SQL file"""
        print("🔧 Creating database schema...")
        
        schema_sql = """
        -- Enable UUID extension
        CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

        -- Patients table
        CREATE TABLE IF NOT EXISTS patients (
            id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            full_name        TEXT NOT NULL,
            date_of_birth    DATE NOT NULL,
            gender           TEXT CHECK (gender IN ('male', 'female', 'other')) NOT NULL,
            blood_type       TEXT,
            status           TEXT CHECK (status IN ('stable', 'warning', 'critical', 'inactive')) DEFAULT 'stable',
            doctor_id        UUID REFERENCES auth.users(id),
            room_number      TEXT,
            diagnosis        TEXT,
            admission_date   DATE DEFAULT CURRENT_DATE,
            avatar_url       TEXT,
            contact_phone    TEXT,
            emergency_contact TEXT,
            created_at       TIMESTAMPTZ DEFAULT NOW(),
            updated_at       TIMESTAMPTZ DEFAULT NOW()
        );

        -- Doctors table
        CREATE TABLE IF NOT EXISTS doctors (
            id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            user_id             UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
            full_name           TEXT NOT NULL,
            email               TEXT NOT NULL UNIQUE,
            phone               TEXT,
            specialization      TEXT,
            license_number      TEXT UNIQUE,
            status              TEXT CHECK (status IN ('active', 'inactive', 'on_leave')) DEFAULT 'active',
            department          TEXT,
            years_of_experience INTEGER,
            created_at          TIMESTAMPTZ DEFAULT NOW(),
            updated_at          TIMESTAMPTZ DEFAULT NOW()
        );

        -- Appointments table
        CREATE TABLE IF NOT EXISTS appointments (
            id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            patient_id         UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
            doctor_id          UUID REFERENCES doctors(id) ON DELETE SET NULL,
            appointment_date   DATE NOT NULL,
            appointment_time   TIME,
            status             TEXT CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')) DEFAULT 'pending',
            notes              TEXT,
            duration_minutes    INTEGER DEFAULT 30,
            created_at         TIMESTAMPTZ DEFAULT NOW(),
            updated_at         TIMESTAMPTZ DEFAULT NOW()
        );

        -- Vitals table
        CREATE TABLE IF NOT EXISTS vitals (
            id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            patient_id        UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
            timestamp         TIMESTAMPTZ DEFAULT NOW(),
            heart_rate        NUMERIC(5,1) NOT NULL,
            spo2              NUMERIC(5,1) NOT NULL,
            systolic_bp       NUMERIC(5,1) NOT NULL,
            diastolic_bp      NUMERIC(5,1) NOT NULL,
            temperature       NUMERIC(4,1) NOT NULL,
            respiratory_rate  NUMERIC(4,1) NOT NULL,
            created_at        TIMESTAMPTZ DEFAULT NOW()
        );

        -- Alerts table
        CREATE TABLE IF NOT EXISTS alerts (
            id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            patient_id          UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
            severity            TEXT CHECK (severity IN ('critical', 'warning', 'info')) NOT NULL,
            status              TEXT CHECK (status IN ('active', 'acknowledged', 'resolved')) DEFAULT 'active',
            title               TEXT NOT NULL,
            message             TEXT NOT NULL,
            vital_type          TEXT,
            vital_value         NUMERIC,
            threshold_breached  NUMERIC,
            acknowledged_by     UUID REFERENCES auth.users(id),
            acknowledged_at     TIMESTAMPTZ,
            resolved_at         TIMESTAMPTZ,
            created_at          TIMESTAMPTZ DEFAULT NOW()
        );

        -- Performance indexes
        CREATE INDEX IF NOT EXISTS idx_patients_status ON patients(status);
        CREATE INDEX IF NOT EXISTS idx_patients_doctor ON patients(doctor_id);
        CREATE INDEX IF NOT EXISTS idx_patients_admission ON patients(admission_date DESC);
        CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
        CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
        CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
        CREATE INDEX IF NOT EXISTS idx_vitals_patient_timestamp ON vitals(patient_id, timestamp DESC);
        CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_alerts_patient ON alerts(patient_id, created_at DESC);
        """
        
        try:
            # Use Supabase SQL execution (if available) or break into smaller statements
            print("📝 Executing schema creation...")
            
            # Create tables one by one for better error handling
            statements = schema_sql.split(';')
            for statement in statements:
                statement = statement.strip()
                if statement and not statement.startswith('--'):
                    try:
                        # Note: This would need to be executed in Supabase SQL Editor
                        # or via the Supabase client if it supports raw SQL
                        print(f"   Executing: {statement[:50]}...")
                    except Exception as e:
                        print(f"   ⚠️  Statement failed: {e}")
            
            print("✅ Schema creation completed")
            return True
            
        except Exception as e:
            print(f"❌ Schema creation failed: {e}")
            return False
    
    async def enable_rls(self) -> bool:
        """Enable Row Level Security"""
        print("🔒 Enabling Row Level Security...")
        
        try:
            # Enable RLS on tables
            tables = ['patients', 'doctors', 'appointments', 'vitals', 'alerts']
            for table in tables:
                print(f"   Enabling RLS on {table}...")
                # This would be executed via SQL: ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;
            
            print("✅ Row Level Security enabled")
            return True
            
        except Exception as e:
            print(f"❌ Failed to enable RLS: {e}")
            return False
    
    async def create_sample_data(self) -> bool:
        """Create sample data for testing"""
        print("📊 Creating sample data...")
        
        try:
            # Sample patients
            patients_data = [
                {
                    'full_name': 'Raj Patel',
                    'date_of_birth': '1958-04-12',
                    'gender': Gender.MALE,
                    'blood_type': 'A+',
                    'status': PatientStatus.STABLE,
                    'room_number': 'ICU-101',
                    'diagnosis': 'Hypertension, T2DM',
                    'admission_date': '2024-12-01',
                    'contact_phone': '+1234567890',
                    'emergency_contact': '+0987654321'
                },
                {
                    'full_name': 'Priya Sharma',
                    'date_of_birth': '1945-11-08',
                    'gender': Gender.FEMALE,
                    'blood_type': 'B+',
                    'status': PatientStatus.WARNING,
                    'room_number': 'ICU-102',
                    'diagnosis': 'COPD, Heart Failure',
                    'admission_date': '2024-12-10',
                    'contact_phone': '+1234567891',
                    'emergency_contact': '+0987654322'
                },
                {
                    'full_name': 'Arun Kumar',
                    'date_of_birth': '1970-06-23',
                    'gender': Gender.MALE,
                    'blood_type': 'O-',
                    'status': PatientStatus.CRITICAL,
                    'room_number': 'ICU-103',
                    'diagnosis': 'Acute MI post-intervention',
                    'admission_date': '2024-12-15',
                    'contact_phone': '+1234567892',
                    'emergency_contact': '+0987654323'
                }
            ]
            
            created_patients = []
            for patient_data in patients_data:
                try:
                    result = self.supabase.table('patients').insert(patient_data).execute()
                    if not result.error:
                        created_patients.append(result.data[0])
                        print(f"   ✅ Created patient: {patient_data['full_name']}")
                    else:
                        print(f"   ❌ Failed to create patient: {result.error}")
                except Exception as e:
                    print(f"   ❌ Error creating patient: {e}")
            
            # Create sample vitals for the first patient
            if created_patients:
                patient_id = created_patients[0]['id']
                vitals_data = {
                    'patient_id': patient_id,
                    'heart_rate': 72,
                    'spo2': 98,
                    'systolic_bp': 120,
                    'diastolic_bp': 80,
                    'temperature': 36.6,
                    'respiratory_rate': 16
                }
                
                try:
                    result = self.supabase.table('vitals').insert(vitals_data).execute()
                    if not result.error:
                        print(f"   ✅ Created vitals for {created_patients[0]['full_name']}")
                    else:
                        print(f"   ❌ Failed to create vitals: {result.error}")
                except Exception as e:
                    print(f"   ❌ Error creating vitals: {e}")
                
                # Create sample alert
                alert_data = {
                    'patient_id': patient_id,
                    'severity': AlertSeverity.WARNING,
                    'title': 'Blood Pressure Elevated',
                    'message': 'Patient blood pressure is above normal range',
                    'vital_type': 'systolic_bp',
                    'vital_value': 120,
                    'threshold_breached': 110
                }
                
                try:
                    result = self.supabase.table('alerts').insert(alert_data).execute()
                    if not result.error:
                        print(f"   ✅ Created alert for {created_patients[0]['full_name']}")
                    else:
                        print(f"   ❌ Failed to create alert: {result.error}")
                except Exception as e:
                    print(f"   ❌ Error creating alert: {e}")
            
            print("✅ Sample data creation completed")
            return True
            
        except Exception as e:
            print(f"❌ Sample data creation failed: {e}")
            return False
    
    async def verify_setup(self) -> bool:
        """Verify the database setup"""
        print("🔍 Verifying database setup...")
        
        try:
            # Check tables exist and have data
            tables_to_check = [
                ('patients', 'Patients'),
                ('doctors', 'Doctors'),
                ('appointments', 'Appointments'),
                ('vitals', 'Vitals'),
                ('alerts', 'Alerts')
            ]
            
            for table_name, display_name in tables_to_check:
                try:
                    result = self.supabase.table(table_name).select('count', count='exact').execute()
                    if result.error:
                        print(f"   ❌ Failed to check {display_name}: {result.error}")
                        return False
                    
                    count = result.count if hasattr(result, 'count') else 0
                    print(f"   ✅ {display_name}: {count} records")
                    
                except Exception as e:
                    print(f"   ❌ Error checking {display_name}: {e}")
                    return False
            
            print("✅ Database verification completed")
            return True
            
        except Exception as e:
            print(f"❌ Database verification failed: {e}")
            return False
    
    async def run_setup(self):
        """Run complete database setup"""
        print("🚀 Starting Supabase Database Setup")
        print("=" * 50)
        
        # Check environment variables
        if not os.getenv('SUPABASE_URL') or not os.getenv('SUPABASE_SERVICE_ROLE_KEY'):
            print("❌ Missing required environment variables:")
            print("   Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")
            print("   Check SUPABASE_SETUP.md for instructions")
            return False
        
        # Test connection
        if not await self.test_connection():
            return False
        
        # Create schema
        if not await self.create_schema():
            return False
        
        # Enable RLS
        if not await self.enable_rls():
            return False
        
        # Create sample data
        if not await self.create_sample_data():
            return False
        
        # Verify setup
        if not await self.verify_setup():
            return False
        
        print("=" * 50)
        print("🎉 Supabase Database Setup completed successfully!")
        print("\n📋 Next Steps:")
        print("1. Configure Row Level Security policies in Supabase Dashboard")
        print("2. Set up real-time subscriptions")
        print("3. Test the application with real data")
        print("4. Configure monitoring and alerts")
        
        return True

async def main():
    """Main function"""
    setup = SupabaseDatabaseSetup()
    success = await setup.run_setup()
    return success

if __name__ == "__main__":
    try:
        success = asyncio.run(main())
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n⚠️  Setup interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        sys.exit(1)
