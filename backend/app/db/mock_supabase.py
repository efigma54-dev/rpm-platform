"""
Mock Supabase client for testing without actual database connection
"""

from typing import Dict, List, Any, Optional
import uuid
from datetime import datetime

class MockTable:
    def __init__(self, table_name: str, data: List[Dict[str, Any]] = None, is_single: bool = False):
        self.table_name = table_name
        self.is_single = is_single
        if data is not None:
            self._data = data
        else:
            self._data = []
            self._initialize_data()
            
    def _initialize_data(self):
        """Initialize with some sample data"""
        if self.table_name == "patients":
            self._data = [
                {
                    "id": "patient_1",
                    "user_id": "patient-001",
                    "medical_record_number": "MR12345",
                    "blood_type": "A+",
                    "allergies": ["Penicillin", "Pollen"],
                    "chronic_conditions": ["Hypertension"],
                    "emergency_contact_name": "Jane Doe",
                    "emergency_contact_phone": "+1234567890",
                    "emergency_contact_relation": "Spouse",
                    "insurance_provider": "Test Insurance",
                    "insurance_policy_number": "POL123456",
                    "preferred_language": "english",
                    "address": "123 Main St",
                    "city": "Test City",
                    "state": "TS",
                    "postal_code": "12345",
                    "country": "USA",
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat(),
                    "users": [{
                        "first_name": "Alice",
                        "last_name": "Williams",
                        "email": "patient@hospital.com",
                        "phone": "+15551234567",
                        "date_of_birth": "1990-01-01",
                        "gender": "female"
                    }]
                }
            ]
        elif self.table_name == "doctors":
            self._data = [
                {
                    "id": "doctor_123",
                    "user_id": "doctor-001",
                    "medical_license_number": "MD123456",
                    "specialization": "Cardiology",
                    "department": "Cardiology",
                    "years_of_experience": 10,
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat(),
                    "users": [{
                        "first_name": "John",
                        "last_name": "Smith",
                        "email": "doctor@hospital.com",
                        "phone": "+15559876543"
                    }]
                }
            ]
        elif self.table_name == "nurses":
            self._data = [
                {
                    "id": "nurse_123",
                    "user_id": "nurse-001",
                    "full_name": "Jane Johnson",
                    "email": "nurse@hospital.com",
                    "phone": "+15557654321",
                    "department": "ICU",
                    "license_number": "RN12345",
                    "years_of_experience": 5,
                    "shift": "day",
                    "status": "active",
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat(),
                    "users": [{
                        "first_name": "Jane",
                        "last_name": "Johnson",
                        "email": "nurse@hospital.com",
                        "phone": "+15557654321"
                    }]
                }
            ]
        elif self.table_name == "vitals":
            self._data = [
                {
                    "id": "vital_1",
                    "patient_id": "patient_1",
                    "heart_rate": 72,
                    "spo2": 98.0,
                    "systolic_bp": 120,
                    "diastolic_bp": 80,
                    "temperature": 36.6,
                    "respiratory_rate": 16,
                    "recorded_at": datetime.utcnow().isoformat(),
                    "timestamp": datetime.utcnow().isoformat(),
                    "created_at": datetime.utcnow().isoformat()
                }
            ]
        elif self.table_name == "alerts":
            self._data = [
                {
                    "id": "alert_1",
                    "patient_id": "patient_1",
                    "severity": "warning",
                    "status": "active",
                    "title": "High Blood Pressure",
                    "message": "Systolic BP above normal range",
                    "vital_type": "systolic_bp",
                    "vital_value": 145,
                    "threshold_breached": 140,
                    "is_read": False,
                    "acknowledged_by": None,
                    "acknowledged_at": None,
                    "resolved_at": None,
                    "created_at": datetime.utcnow().isoformat()
                }
            ]
        elif self.table_name == "users":
            self._data = [
                {
                    "id": "admin-001",
                    "email": "admin@hospital.com",
                    "first_name": "Admin",
                    "last_name": "User",
                    "role": "admin"
                },
                {
                    "id": "doctor-001",
                    "email": "doctor@hospital.com",
                    "first_name": "John",
                    "last_name": "Smith",
                    "role": "doctor"
                },
                {
                    "id": "patient-001",
                    "email": "patient@hospital.com",
                    "first_name": "Alice",
                    "last_name": "Williams",
                    "role": "patient"
                }
            ]
            
    def select(self, columns: str = "*", count: Optional[str] = None):
        """Mock select operation"""
        return self
        
    def eq(self, column: str, value: Any):
        """Mock equality filter"""
        filtered = [item for item in self._data if item.get(column) == value]
        return MockTable(self.table_name, filtered, self.is_single)
        
    def neq(self, column: str, value: Any):
        """Mock inequality filter"""
        filtered = [item for item in self._data if item.get(column) != value]
        return MockTable(self.table_name, filtered, self.is_single)
        
    def gte(self, column: str, value: Any):
        """Mock greater than or equal filter"""
        filtered = [item for item in self._data if item.get(column) is not None and item.get(column) >= value]
        return MockTable(self.table_name, filtered, self.is_single)
        
    def lte(self, column: str, value: Any):
        """Mock less than or equal filter"""
        filtered = [item for item in self._data if item.get(column) is not None and item.get(column) <= value]
        return MockTable(self.table_name, filtered, self.is_single)

    def lt(self, column: str, value: Any):
        """Mock less than filter"""
        filtered = [item for item in self._data if item.get(column) is not None and item.get(column) < value]
        return MockTable(self.table_name, filtered, self.is_single)

    def gt(self, column: str, value: Any):
        """Mock greater than filter"""
        filtered = [item for item in self._data if item.get(column) is not None and item.get(column) > value]
        return MockTable(self.table_name, filtered, self.is_single)
        
    def ilike(self, column: str, pattern: str):
        """Mock case-insensitive like filter"""
        import re
        regex_pattern = pattern.replace("%", ".*")
        filtered = [
            item for item in self._data 
            if item.get(column) is not None and re.search(regex_pattern, str(item.get(column)), re.IGNORECASE)
        ]
        return MockTable(self.table_name, filtered, self.is_single)
        
    def order(self, column: str, desc: bool = False, asc: bool = True):
        """Mock order operation"""
        reverse_order = desc if desc else not asc
        sorted_data = sorted(
            self._data, 
            key=lambda x: x.get(column, ""), 
            reverse=reverse_order
        )
        return MockTable(self.table_name, sorted_data, self.is_single)
        
    def range(self, start: int, end: int):
        """Mock range operation"""
        paginated = self._data[start:end+1]
        return MockTable(self.table_name, paginated, self.is_single)
        
    def limit(self, count: int):
        """Mock limit operation"""
        limited = self._data[:count]
        return MockTable(self.table_name, limited, self.is_single)
        
    def single(self):
        """Mock single operation"""
        return MockTable(self.table_name, self._data, is_single=True)
        
    def insert(self, data: Dict[str, Any]):
        """Mock insert operation"""
        if isinstance(data, list):
            for item in data:
                if "id" not in item:
                    item["id"] = str(uuid.uuid4())
                item["created_at"] = datetime.utcnow().isoformat()
                item["updated_at"] = datetime.utcnow().isoformat()
            self._data.extend(data)
            return MockTable(self.table_name, data, self.is_single)
        else:
            if "id" not in data:
                data["id"] = str(uuid.uuid4())
            data["created_at"] = datetime.utcnow().isoformat()
            data["updated_at"] = datetime.utcnow().isoformat()
            self._data.append(data)
            return MockTable(self.table_name, [data], self.is_single)
            
    def update(self, data: Dict[str, Any]):
        """Mock update operation"""
        for item in self._data:
            item.update(data)
            item["updated_at"] = datetime.utcnow().isoformat()
        return MockTable(self.table_name, self._data, self.is_single)
        
    def delete(self):
        """Mock delete operation"""
        deleted = self._data.copy()
        self._data.clear()
        return MockTable(self.table_name, deleted, self.is_single)
        
    def execute(self):
        """Mock execute operation"""
        return MockResponse(self._data, self.is_single)

class MockResponse:
    def __init__(self, data: List[Dict[str, Any]], is_single: bool = False):
        if is_single:
            self.data = data[0] if data else None
        else:
            self.data = data
        self.count = len(data)

    def execute(self):
        return self

class MockSupabaseClient:
    def __init__(self):
        self.auth = MockAuth()
        
    def table(self, table_name: str):
        return MockTable(table_name)
        
    def from_(self, table_name: str):
        return self.table(table_name)

class MockAuth:
    def get_user(self, token: str):
        if token:
            return MockUserResponse()
        return MockUserResponse(user=None)
        
    def admin(self):
        return self
        
    def get_user_by_id(self, user_id: str):
        return MockUserResponse()

class MockUserResponse:
    def __init__(self, user=None):
        self.user = user or {
            "id": "user_123",
            "email": "doctor@example.com",
            "user_metadata": {"role": "doctor"},
            "app_metadata": {"role": "doctor"}
        }

mock_supabase_client = MockSupabaseClient()
