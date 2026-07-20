"""
SQLite Database Configuration for Hospital Management System
Replaces Supabase configuration with local SQLite setup
"""

import sqlite3
import os
from typing import Optional, List, Dict, Any
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class SQLiteConnection:
    """SQLite connection manager for Hospital Management System"""
    
    def __init__(self, db_path: str = "data/hospital_management.db"):
        self.db_path = db_path
        self._ensure_db_directory()
        self.create_schema()
    
    def _ensure_db_directory(self):
        """Ensure database directory exists"""
        db_dir = os.path.dirname(self.db_path)
        if db_dir and not os.path.exists(db_dir):
            os.makedirs(db_dir, exist_ok=True)
            logger.info(f"Created database directory: {db_dir}")

    def create_schema(self):
        """Create SQLite schema if tables do not exist"""
        conn = self.get_connection()
        try:
            cursor = conn.cursor()
            
            # users table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                first_name TEXT,
                last_name TEXT,
                email TEXT UNIQUE,
                phone TEXT,
                date_of_birth TEXT,
                gender TEXT,
                role TEXT,
                profile_image_url TEXT,
                status TEXT DEFAULT 'active',
                email_verified INTEGER DEFAULT 0,
                last_login TEXT,
                created_at TEXT,
                updated_at TEXT
            )
            """)
            
            # patients table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                id TEXT PRIMARY KEY,
                user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
                medical_record_number TEXT UNIQUE,
                blood_type TEXT,
                allergies TEXT,
                chronic_conditions TEXT,
                emergency_contact_name TEXT,
                emergency_contact_phone TEXT,
                emergency_contact_relation TEXT,
                insurance_provider TEXT,
                insurance_policy_number TEXT,
                preferred_language TEXT DEFAULT 'english',
                address TEXT,
                city TEXT,
                state TEXT,
                postal_code TEXT,
                country TEXT DEFAULT 'USA',
                created_at TEXT,
                updated_at TEXT
            )
            """)
            
            # doctors table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS doctors (
                id TEXT PRIMARY KEY,
                user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
                medical_license_number TEXT UNIQUE,
                specialization TEXT,
                department TEXT,
                years_of_experience INTEGER,
                education TEXT,
                certifications TEXT,
                consultation_fee REAL,
                available_days TEXT,
                available_time_start TEXT,
                available_time_end TEXT,
                appointment_duration INTEGER,
                max_patients_per_day INTEGER,
                telemedicine_enabled INTEGER,
                room_number TEXT,
                floor_number TEXT,
                created_at TEXT,
                updated_at TEXT
            )
            """)
            
            # nurses table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS nurses (
                id TEXT PRIMARY KEY,
                user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
                full_name TEXT,
                email TEXT UNIQUE,
                phone TEXT,
                department TEXT,
                license_number TEXT UNIQUE,
                years_of_experience INTEGER,
                specialization TEXT,
                shift TEXT,
                status TEXT DEFAULT 'active',
                avatar_url TEXT,
                created_at TEXT,
                updated_at TEXT
            )
            """)
            
            # appointments table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS appointments (
                id TEXT PRIMARY KEY,
                patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
                doctor_id TEXT REFERENCES doctors(id) ON DELETE SET NULL,
                appointment_date TEXT,
                appointment_time TEXT,
                appointment_type TEXT,
                reason_for_visit TEXT,
                symptoms TEXT,
                notes TEXT,
                status TEXT DEFAULT 'pending',
                doctor_notes TEXT,
                prescription TEXT,
                duration_minutes INTEGER DEFAULT 30,
                created_by TEXT,
                created_at TEXT,
                updated_at TEXT
            )
            """)
            
            # Safely add created_by if appointments table was already created
            try:
                cursor.execute("ALTER TABLE appointments ADD COLUMN created_by TEXT")
            except Exception:
                pass
            
            # vitals table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS vitals (
                id TEXT PRIMARY KEY,
                patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
                timestamp TEXT,
                heart_rate REAL,
                spo2 REAL,
                systolic_bp REAL,
                diastolic_bp REAL,
                temperature REAL,
                respiratory_rate REAL,
                created_at TEXT
            )
            """)
            
            # alerts table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS alerts (
                id TEXT PRIMARY KEY,
                patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
                severity TEXT,
                status TEXT DEFAULT 'active',
                title TEXT,
                message TEXT,
                vital_type TEXT,
                vital_value REAL,
                threshold_breached REAL,
                acknowledged_by TEXT REFERENCES users(id),
                acknowledged_at TEXT,
                resolved_at TEXT,
                created_at TEXT
            )
            """)
            
            # Seed default mock data if users table is empty
            cursor.execute("SELECT COUNT(*) FROM users")
            if cursor.fetchone()[0] == 0:
                logger.info("Seeding default mock data into SQLite database...")
                now_str = datetime.now().isoformat()
                
                # Mock users
                users_data = [
                    ("admin-001", "Admin", "User", "admin@hospital.com", "+15550000000", "1980-01-01", "other", "admin", "active", 1, now_str, now_str),
                    ("doctor-001", "John", "Smith", "doctor@hospital.com", "+15559876543", "1975-05-15", "male", "doctor", "active", 1, now_str, now_str),
                    ("nurse-001", "Jane", "Johnson", "nurse@hospital.com", "+15557654321", "1985-08-20", "female", "nurse", "active", 1, now_str, now_str),
                    ("patient-001", "Alice", "Williams", "patient@hospital.com", "+15551234567", "1990-01-01", "female", "patient", "active", 1, now_str, now_str),
                    ("test-user-id", "Test", "User", "patient-new@hospital.com", "+15551111111", "1995-10-10", "male", "patient", "active", 1, now_str, now_str),
                    ("doctor-user-id", "Doctor", "User", "doctor-new@hospital.com", "+15552222222", "1970-12-12", "male", "doctor", "active", 1, now_str, now_str),
                    ("test-patient-id-1", "Patient", "One", "patient-1@hospital.com", "+15553333333", "1991-02-02", "male", "patient", "active", 1, now_str, now_str),
                    ("test-patient-id-2", "Patient", "Two", "patient-2@hospital.com", "+15554444444", "1992-03-03", "female", "patient", "active", 1, now_str, now_str)
                ]
                cursor.executemany("""
                INSERT INTO users (id, first_name, last_name, email, phone, date_of_birth, gender, role, status, email_verified, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, users_data)
                
                # Mock patients
                patients_data = [
                    ("test-patient-id", "admin-001", "MR12345", "A+", "[\"Penicillin\", \"Pollen\"]", "[\"Hypertension\"]", "Jane Doe", "+1234567890", "Spouse", "Test Insurance", "POL123456", "english", "123 Main St", "Test City", "TS", "12345", "USA", now_str, now_str),
                    ("test-patient-id-1", "test-patient-id-1", "MR123451", "O-", "[]", "[]", "Emergency Contact", "+15553333333", "Friend", "Insurance Co", "POL987654", "english", "456 St", "Test City", "TS", "12345", "USA", now_str, now_str),
                    ("test-patient-id-2", "test-patient-id-2", "MR123452", "B+", "[]", "[]", "Emergency Contact", "+15554444444", "Friend", "Insurance Co", "POL987655", "english", "789 St", "Test City", "TS", "12345", "USA", now_str, now_str)
                ]
                cursor.executemany("""
                INSERT INTO patients (id, user_id, medical_record_number, blood_type, allergies, chronic_conditions, emergency_contact_name, emergency_contact_phone, emergency_contact_relation, insurance_provider, insurance_policy_number, preferred_language, address, city, state, postal_code, country, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, patients_data)
                
                # Mock doctors
                doctors_data = [
                    ("test-doctor-id", "admin-001", "MD123456", "Cardiology", "Cardiology", 10, "[\"MD from Test University\"]", "[\"Board Certified\"]", 150.0, "[\"monday\",\"tuesday\",\"wednesday\",\"thursday\",\"friday\"]", "09:00:00", "17:00:00", 30, 20, 1, "101", "1", now_str, now_str)
                ]
                cursor.executemany("""
                INSERT INTO doctors (id, user_id, medical_license_number, specialization, department, years_of_experience, education, certifications, consultation_fee, available_days, available_time_start, available_time_end, appointment_duration, max_patients_per_day, telemedicine_enabled, room_number, floor_number, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, doctors_data)
                
                # Mock appointments
                appointments_data = [
                    ("test-appointment-id", "test-patient-id", "test-doctor-id", "2024-12-25", "10:30:00", "in_person", "Regular checkup", "[\"Headache\", \"Fatigue\"]", "Patient reports headaches", "pending", "Doctor notes", "Prescription", 30, "admin-001", now_str, now_str)
                ]
                cursor.executemany("""
                INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, appointment_type, reason_for_visit, symptoms, notes, status, doctor_notes, prescription, duration_minutes, created_by, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, appointments_data)
            
            conn.commit()
            logger.info("✅ SQLite Database schema initialized and seeded successfully")
        except Exception as e:
            logger.error(f"❌ Failed to create/seed SQLite schema: {str(e)}")
            conn.rollback()
        finally:
            conn.close()
    
    def get_connection(self) -> sqlite3.Connection:
        """Get database connection with proper settings"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row  # Enable dict-like row access
        conn.execute("PRAGMA foreign_keys = OFF")  # Disable foreign key constraints for development/testing ease
        conn.execute("PRAGMA journal_mode = WAL")  # Enable WAL mode for better concurrency
        return conn
    
    def execute_query(self, query: str, params: tuple = ()) -> List[Dict]:
        """Execute a query and return results as list of dictionaries"""
        conn = self.get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute(query, params)
            results = cursor.fetchall()
            return [dict(row) for row in results]
        except Exception as e:
            logger.error(f"Query execution failed: {str(e)}")
            return []
        finally:
            conn.close()
    
    def execute_single(self, query: str, params: tuple = ()) -> Optional[Dict]:
        """Execute a query and return single result"""
        conn = self.get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute(query, params)
            result = cursor.fetchone()
            return dict(result) if result else None
        except Exception as e:
            logger.error(f"Query execution failed: {str(e)}")
            return None
        finally:
            conn.close()
    
    def execute_insert(self, table: str, data: Dict[str, Any]) -> str:
        """Insert data into table and return ID"""
        conn = self.get_connection()
        try:
            cursor = conn.cursor()
            
            # Fetch valid columns in target SQLite table
            cursor.execute(f"PRAGMA table_info({table})")
            columns_info = cursor.fetchall()
            valid_columns = {col[1] for col in columns_info}
            
            import json
            import uuid
            # Filter and serialize
            filtered_data = {}
            for k, v in data.items():
                if k in valid_columns:
                    if isinstance(v, (list, dict)):
                        filtered_data[k] = json.dumps(v)
                    else:
                        filtered_data[k] = v
            
            # Generate UUID if id column exists and is not provided
            if "id" in valid_columns and ("id" not in filtered_data or not filtered_data["id"]):
                filtered_data["id"] = str(uuid.uuid4())
                # Also update original dictionary so calling function has access to it
                if isinstance(data, dict):
                    data["id"] = filtered_data["id"]
            
            if not filtered_data:
                logger.error(f"Insert failed: No valid columns found for table {table}")
                return None

            # Build dynamic INSERT query
            columns = list(filtered_data.keys())
            placeholders = ", ".join(["?" for _ in columns])
            query = f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({placeholders})"
            
            cursor.execute(query, tuple(filtered_data.values()))
            conn.commit()
            
            # Return generated UUID if exists, otherwise lastrowid
            return filtered_data.get("id", cursor.lastrowid)
        except Exception as e:
            logger.error(f"Insert failed: {str(e)}")
            conn.rollback()
            return None
        finally:
            conn.close()
    
    def execute_update(self, table: str, data: Dict[str, Any], where_clause: str, where_params: tuple = ()) -> bool:
        """Update data in table"""
        conn = self.get_connection()
        try:
            cursor = conn.cursor()
            
            # Fetch valid columns in target SQLite table
            cursor.execute(f"PRAGMA table_info({table})")
            columns_info = cursor.fetchall()
            valid_columns = {col[1] for col in columns_info}
            
            import json
            # Filter and serialize
            filtered_data = {}
            for k, v in data.items():
                if k in valid_columns:
                    if isinstance(v, (list, dict)):
                        filtered_data[k] = json.dumps(v)
                    else:
                        filtered_data[k] = v

            if not filtered_data:
                return False

            # Build dynamic UPDATE query
            set_clause = ", ".join([f"{k} = ?" for k in filtered_data.keys()])
            query = f"UPDATE {table} SET {set_clause} WHERE {where_clause}"
            
            cursor.execute(query, tuple(filtered_data.values()) + where_params)
            conn.commit()
            return True
        except Exception as e:
            logger.error(f"Update failed: {str(e)}")
            conn.rollback()
            return False
        finally:
            conn.close()
    
    def execute_delete(self, table: str, where_clause: str, where_params: tuple = ()) -> bool:
        """Delete data from table"""
        conn = self.get_connection()
        try:
            cursor = conn.cursor()
            query = f"DELETE FROM {table} WHERE {where_clause}"
            cursor.execute(query, where_params)
            conn.commit()
            return True
        except Exception as e:
            logger.error(f"Delete failed: {str(e)}")
            conn.rollback()
            return False
        finally:
            conn.close()

# Global SQLite connection instance
sqlite_connection = SQLiteConnection()

def get_sqlite_connection() -> SQLiteConnection:
    """Get SQLite connection instance"""
    return sqlite_connection

# Compatibility functions for existing code
def get_supabase():
    """Compatibility function - returns database connection"""
    return get_database()
