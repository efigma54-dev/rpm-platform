-- =====================================================
-- MediPulse Remote Patient Monitoring - Database Schema
-- Run this in Supabase SQL Editor
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Patients table ─────────────────────────────────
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

-- ── Vitals table ────────────────────────────────────
CREATE TABLE IF NOT EXISTS vitals (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id        UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  timestamp         TIMESTAMPTZ DEFAULT NOW(),
  heart_rate        NUMERIC(5,1) NOT NULL,    -- bpm
  spo2              NUMERIC(5,1) NOT NULL,    -- %
  systolic_bp       NUMERIC(5,1) NOT NULL,    -- mmHg
  diastolic_bp      NUMERIC(5,1) NOT NULL,    -- mmHg
  temperature       NUMERIC(4,1) NOT NULL,    -- °C
  respiratory_rate  NUMERIC(4,1) NOT NULL,    -- /min
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast patient-based queries
CREATE INDEX IF NOT EXISTS idx_vitals_patient_timestamp
  ON vitals (patient_id, timestamp DESC);

-- ── Alerts table ────────────────────────────────────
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

CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_patient ON alerts (patient_id, created_at DESC);

-- ── Row Level Security ──────────────────────────────
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals   ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts   ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all (adjust per role in production)
CREATE POLICY "Authenticated can view patients"
  ON patients FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can view vitals"
  ON vitals FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can view alerts"
  ON alerts FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Service role full access patients"
  ON patients USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access vitals"
  ON vitals USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access alerts"
  ON alerts USING (auth.role() = 'service_role');

-- ── Enable Realtime ─────────────────────────────────
-- Run in Supabase Dashboard > Database > Replication
-- Or via SQL:
ALTER PUBLICATION supabase_realtime ADD TABLE vitals;
ALTER PUBLICATION supabase_realtime ADD TABLE alerts;

-- ── Demo seed data ──────────────────────────────────
INSERT INTO patients (full_name, date_of_birth, gender, blood_type, status, room_number, diagnosis, admission_date)
VALUES
  ('Raj Patel',        '1958-04-12', 'male',   'A+', 'stable',   'ICU-101', 'Hypertension, T2DM',       '2024-12-01'),
  ('Priya Sharma',     '1945-11-08', 'female',  'B+', 'warning',  'ICU-102', 'COPD, Heart Failure',      '2024-12-10'),
  ('Arun Kumar',       '1970-06-23', 'male',   'O-', 'critical', 'ICU-103', 'Acute MI post-intervention','2024-12-15'),
  ('Sunita Desai',     '1965-03-17', 'female',  'AB+','stable',   'Ward-204','Post-surgery recovery',    '2025-01-02'),
  ('Mohammed Khan',    '1952-09-30', 'male',   'O+', 'stable',   'Ward-205','Chronic Kidney Disease',   '2025-01-05');

SELECT 'Schema + seed data applied successfully!' AS result;
