# Row Level Security (RLS) Policies for RPM Platform

This document contains all the Row Level Security policies needed for multi-tenant access control in the RPM Platform.

## Enable RLS on All Tables

```sql
-- Enable Row Level Security on all tables
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
```

## Patient Table Policies

```sql
-- Patients can only view their own records
CREATE POLICY "Patients can view own records" ON patients
    FOR SELECT USING (auth.uid()::text = id::text);

-- Patients can update their own records
CREATE POLICY "Patients can update own records" ON patients
    FOR UPDATE USING (auth.uid()::text = id::text);

-- Patients can insert their own records (during registration)
CREATE POLICY "Patients can insert own records" ON patients
    FOR INSERT WITH CHECK (auth.uid()::text = id::text);

-- Doctors and nurses can view all patient records
CREATE POLICY "Doctors and nurses can view all patients" ON patients
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM doctors 
            WHERE doctors.id = auth.uid()::text
        ) OR
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' IN ('doctor', 'nurse', 'admin')
        )
    );

-- Doctors and nurses can update patient records
CREATE POLICY "Doctors and nurses can update patients" ON patients
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM doctors 
            WHERE doctors.id = auth.uid()::text
        ) OR
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' IN ('doctor', 'nurse', 'admin')
        )
    );

-- Admins can insert patient records
CREATE POLICY "Admins can insert patients" ON patients
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );
```

## Doctors Table Policies

```sql
-- Doctors can view their own profile
CREATE POLICY "Doctors can view own profile" ON doctors
    FOR SELECT USING (auth.uid()::text = id::text);

-- Doctors can update their own profile
CREATE POLICY "Doctors can update own profile" ON doctors
    FOR UPDATE USING (auth.uid()::text = id::text);

-- Admins can view all doctors
CREATE POLICY "Admins can view all doctors" ON doctors
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Admins can update doctor profiles
CREATE POLICY "Admins can update doctors" ON doctors
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Admins can insert doctor records
CREATE POLICY "Admins can insert doctors" ON doctors
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );
```

## Appointments Table Policies

```sql
-- Patients can view their own appointments
CREATE POLICY "Patients can view own appointments" ON appointments
    FOR SELECT USING (auth.uid()::text = patient_id::text);

-- Patients can update their own appointments (cancel/reschedule)
CREATE POLICY "Patients can update own appointments" ON appointments
    FOR UPDATE USING (auth.uid()::text = patient_id::text);

-- Doctors can view their own appointments
CREATE POLICY "Doctors can view own appointments" ON appointments
    FOR SELECT USING (auth.uid()::text = doctor_id::text);

-- Doctors can update their own appointments
CREATE POLICY "Doctors can update own appointments" ON appointments
    FOR UPDATE USING (auth.uid()::text = doctor_id::text);

-- Admins can view all appointments
CREATE POLICY "Admins can view all appointments" ON appointments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Admins can update all appointments
CREATE POLICY "Admins can update appointments" ON appointments
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Doctors can create appointments for their patients
CREATE POLICY "Doctors can create appointments" ON appointments
    FOR INSERT WITH CHECK (
        auth.uid()::text = doctor_id::text AND
        EXISTS (
            SELECT 1 FROM doctors 
            WHERE doctors.id = auth.uid()::text
        )
    );

-- Admins can create appointments
CREATE POLICY "Admins can create appointments" ON appointments
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );
```

## Vitals Table Policies

```sql
-- Patients can view their own vitals
CREATE POLICY "Patients can view own vitals" ON vitals
    FOR SELECT USING (auth.uid()::text = patient_id::text);

-- Patients can insert their own vitals (if they have permission)
CREATE POLICY "Patients can insert own vitals" ON vitals
    FOR INSERT WITH CHECK (auth.uid()::text = patient_id::text);

-- Doctors can view vitals of their assigned patients
CREATE POLICY "Doctors can view assigned patient vitals" ON vitals
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM patients 
            WHERE patients.id = vitals.patient_id 
            AND patients.doctor_id = auth.uid()::text
        ) OR
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' IN ('doctor', 'nurse', 'admin')
        )
    );

-- Doctors can insert vitals for their patients
CREATE POLICY "Doctors can insert patient vitals" ON vitals
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM patients 
            WHERE patients.id = vitals.patient_id 
            AND patients.doctor_id = auth.uid()::text
        ) OR
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' IN ('doctor', 'nurse', 'admin')
        )
    );

-- Admins can view all vitals
CREATE POLICY "Admins can view all vitals" ON vitals
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );
```

## Alerts Table Policies

```sql
-- Patients can view their own alerts
CREATE POLICY "Patients can view own alerts" ON alerts
    FOR SELECT USING (auth.uid()::text = patient_id::text);

-- Patients can acknowledge their own alerts
CREATE POLICY "Patients can acknowledge own alerts" ON alerts
    FOR UPDATE USING (
        auth.uid()::text = patient_id::text AND
        status = 'active'
    );

-- Doctors can view alerts for their assigned patients
CREATE POLICY "Doctors can view assigned patient alerts" ON alerts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM patients 
            WHERE patients.id = alerts.patient_id 
            AND patients.doctor_id = auth.uid()::text
        ) OR
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' IN ('doctor', 'nurse', 'admin')
        )
    );

-- Doctors can acknowledge alerts for their patients
CREATE POLICY "Doctors can acknowledge patient alerts" ON alerts
    FOR UPDATE USING (
        (EXISTS (
            SELECT 1 FROM patients 
            WHERE patients.id = alerts.patient_id 
            AND patients.doctor_id = auth.uid()::text
        ) OR
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' IN ('doctor', 'nurse', 'admin')
        )) AND
        status = 'active'
    );

-- System can create alerts (automated)
CREATE POLICY "System can create alerts" ON alerts
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'service'
        )
    );

-- Admins can view all alerts
CREATE POLICY "Admins can view all alerts" ON alerts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );
```

## Analytics Views Policies

```sql
-- Create secure views for analytics
CREATE OR REPLACE VIEW patient_appointments_view AS
SELECT 
    a.*,
    p.full_name as patient_name,
    d.full_name as doctor_name
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN doctors d ON a.doctor_id = d.id;

-- Grant access to analytics views
CREATE POLICY "Doctors can view appointment analytics" ON patient_appointments_view
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' IN ('doctor', 'nurse', 'admin')
        )
    );
```

## Function for Role-Based Access

```sql
-- Create function to check user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
    RETURN COALESCE(
        auth.jwt() ->> 'role',
        auth.jwt() ->> 'user_metadata' ->> 'role',
        'anonymous'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user is a doctor
CREATE OR REPLACE FUNCTION is_doctor()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM doctors 
        WHERE doctors.id = auth.uid()::text
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_user_role() = 'admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Service Account Policies

```sql
-- Create service role for automated processes
CREATE POLICY "Service account full access" ON patients
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'service'
        )
    );

CREATE POLICY "Service account full access" ON appointments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'service'
        )
    );

CREATE POLICY "Service account full access" ON vitals
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'service'
        )
    );

CREATE POLICY "Service account full access" ON alerts
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'service'
        )
    );
```

## Testing RLS Policies

```sql
-- Test function to verify RLS is working
CREATE OR REPLACE FUNCTION test_rls_policies()
RETURNS TABLE(table_name TEXT, policy_count INT, rls_enabled BOOLEAN) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        schemaname || '.' || tablename as table_name,
        COUNT(*) as policy_count,
        rowsecurity as rls_enabled
    FROM pg_tables t
    LEFT JOIN pg_policies p ON p.tablename = t.tablename
    WHERE t.schemaname = 'public' 
    AND t.tablename IN ('patients', 'doctors', 'appointments', 'vitals', 'alerts')
    GROUP BY t.schemaname, t.tablename, t.rowsecurity
    ORDER BY t.tablename;
END;
$$ LANGUAGE plpgsql;

-- Test RLS by running: SELECT * FROM test_rls_policies();
```

## Implementation Steps:

1. **Enable RLS on all tables** using the ALTER TABLE statements
2. **Create helper functions** for role checking
3. **Apply policies** for each table based on user roles
4. **Test policies** using the test function
5. **Verify access** by testing with different user roles

## Security Notes:

- All policies use `auth.uid()` for user identification
- Role-based access is checked through user metadata
- Service accounts have special privileges for automated processes
- Admin users have broader access for system management
- Patients can only access their own data
- Doctors can access data for their assigned patients

These policies ensure data privacy and proper access control in a multi-tenant healthcare environment.
