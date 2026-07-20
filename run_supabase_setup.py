#!/usr/bin/env python3
"""
Simple Supabase Database Setup
Basic setup without backend dependencies
"""

import os
import asyncio
import sys
from pathlib import Path

# Check for required environment variables
def check_environment():
    """Check if required environment variables are set"""
    required_vars = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']
    missing_vars = []
    
    for var in required_vars:
        if not os.getenv(var):
            missing_vars.append(var)
    
    if missing_vars:
        print("❌ Missing required environment variables:")
        for var in missing_vars:
            print(f"   {var}")
        print("\nPlease set these in your .env file:")
        print("SUPABASE_URL=https://your-project.supabase.co")
        print("SUPABASE_SERVICE_ROLE_KEY=your-service-role-key")
        return False
    
    return True

def create_basic_schema_sql():
    """Generate basic SQL schema for Supabase"""
    return """
-- ================================================
-- RPM Platform - Supabase Database Schema
-- ================================================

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

-- Enable Row Level Security
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (allow authenticated users)
CREATE POLICY "Users can view patients" ON patients FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can insert patients" ON patients FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update patients" ON patients FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can view doctors" ON doctors FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can insert doctors" ON doctors FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update doctors" ON doctors FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can view appointments" ON appointments FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can insert appointments" ON appointments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update appointments" ON appointments FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can view vitals" ON vitals FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can insert vitals" ON vitals FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can view alerts" ON alerts FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can insert alerts" ON alerts FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update alerts" ON alerts FOR UPDATE USING (auth.role() = 'authenticated');

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE vitals;
ALTER PUBLICATION supabase_realtime ADD TABLE alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;

-- Sample data
INSERT INTO patients (full_name, date_of_birth, gender, blood_type, status, room_number, diagnosis, admission_date) 
VALUES 
('Raj Patel', '1958-04-12', 'male', 'A+', 'stable', 'ICU-101', 'Hypertension, T2DM', '2024-12-01'),
('Priya Sharma', '1945-11-08', 'female', 'B+', 'warning', 'ICU-102', 'COPD, Heart Failure', '2024-12-10'),
('Arun Kumar', '1970-06-23', 'male', 'O-', 'critical', 'ICU-103', 'Acute MI post-intervention', '2024-12-15'),
('Sunita Desai', '1965-03-17', 'female', 'AB+', 'stable', 'Ward-204', 'Post-surgery recovery', '2025-01-02'),
('Mohammed Khan', '1952-09-30', 'male', 'O+', 'stable', 'Ward-205', 'Chronic Kidney Disease', '2025-01-05');

SELECT 'Database setup completed successfully!' as result;
"""

def save_schema_to_file():
    """Save schema to SQL file"""
    schema_sql = create_basic_schema_sql()
    
    try:
        with open('supabase_schema_complete.sql', 'w') as f:
            f.write(schema_sql)
        print("✅ Schema saved to 'supabase_schema_complete.sql'")
        return True
    except Exception as e:
        print(f"❌ Failed to save schema file: {e}")
        return False

def print_setup_instructions():
    """Print instructions for manual setup"""
    print("\n🔧 Next Steps:")
    print("1. Open Supabase Dashboard → SQL Editor")
    print("2. Copy and paste the contents of 'supabase_schema_complete.sql'")
    print("3. Execute the SQL to create tables and indexes")
    print("4. Configure Row Level Security policies in Dashboard")
    print("5. Enable Realtime for live updates")
    print("6. Test the setup with your application")
    
    print("\n📋 Manual Setup Commands:")
    print("- Go to: https://app.supabase.com/project/_/sql")
    print("- Paste the SQL content")
    print("- Click 'Run' to execute")
    
    print("\n⚠️  Important Notes:")
    print("- Ensure your project has RLS enabled")
    print("- Check that all tables are created successfully")
    print("- Verify indexes are created for performance")
    print("- Test with sample data insertion")

async def main():
    """Main setup function"""
    print("🚀 RPM Platform - Supabase Database Setup")
    print("=" * 50)
    
    # Check environment
    if not check_environment():
        return False
    
    # Create schema file
    if not save_schema_to_file():
        return False
    
    print("\n✅ Setup preparation completed!")
    print_setup_instructions()
    
    return True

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
