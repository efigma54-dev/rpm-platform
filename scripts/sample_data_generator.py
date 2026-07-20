#!/usr/bin/env python3
"""
Sample Data Generator for Supabase
Generates realistic sample data for testing the RPM platform
"""

import asyncio
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any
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

class SampleDataGenerator:
    def __init__(self):
        self.supabase = supabase_client.initialize()
        
        # Sample data
        self.first_names = [
            "John", "Jane", "Robert", "Mary", "Michael", "Patricia", "William", "Jennifer",
            "David", "Linda", "Richard", "Elizabeth", "Joseph", "Barbara", "Thomas", "Susan",
            "Charles", "Jessica", "Christopher", "Sarah", "Daniel", "Karen", "Matthew", "Nancy",
            "Anthony", "Lisa", "Mark", "Betty", "Donald", "Helen", "Steven", "Sandra",
            "Paul", "Donna", "Andrew", "Carol", "Joshua", "Ruth", "Kenneth", "Sharon"
        ]
        
        self.last_names = [
            "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
            "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
            "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
            "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker"
        ]
        
        self.diagnoses = [
            "Hypertension", "Type 2 Diabetes", "Coronary Artery Disease", "Heart Failure",
            "Atrial Fibrillation", "COPD", "Asthma", "Pneumonia", "Stroke", "Kidney Disease",
            "Liver Disease", "Arthritis", "Depression", "Anxiety", "Sleep Apnea"
        ]
        
        self.specializations = [
            "Cardiology", "Internal Medicine", "Pulmonology", "Nephrology", "Endocrinology",
            "Neurology", "Gastroenterology", "Rheumatology", "Infectious Disease", "Oncology"
        ]
        
        self.departments = [
            "Cardiology Department", "Internal Medicine", "ICU", "Emergency Department",
            "Outpatient Clinic", "Surgical Ward", "Medical Ward", "Rehabilitation"
        ]
        
        self.alert_messages = [
            "Heart rate exceeds normal range",
            "Blood pressure dangerously high",
            "Oxygen saturation below threshold",
            "Temperature indicates fever",
            "Respiratory rate abnormal",
            "Multiple vitals out of range",
            "Patient condition deteriorating",
            "Critical vital sign detected"
        ]
    
    async def generate_patients(self, count: int = 50) -> List[str]:
        """Generate sample patients"""
        print(f"Generating {count} sample patients...")
        patient_ids = []
        
        for i in range(count):
            # Random patient data
            first_name = random.choice(self.first_names)
            last_name = random.choice(self.last_names)
            full_name = f"{first_name} {last_name}"
            
            # Random date of birth (18-85 years old)
            days_ago = random.randint(18 * 365, 85 * 365)
            date_of_birth = (datetime.now() - timedelta(days=days_ago)).strftime("%Y-%m-%d")
            
            # Random other data
            gender = random.choice(list(Gender))
            blood_type = random.choice(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"])
            status = random.choices(
                list(PatientStatus),
                weights=[0.6, 0.25, 0.1, 0.05]  # More stable patients
            )[0]
            
            room_number = f"{random.randint(100, 999)}{random.choice(['A', 'B', 'C'])}"
            diagnosis = random.choice(self.diagnoses)
            admission_date = (datetime.now() - timedelta(days=random.randint(1, 30))).strftime("%Y-%m-%d")
            
            # Generate phone numbers
            contact_phone = f"+1{random.randint(200, 999)}{random.randint(200, 999)}{random.randint(1000, 9999)}"
            emergency_contact = f"+1{random.randint(200, 999)}{random.randint(200, 999)}{random.randint(1000, 9999)}"
            
            patient_data = PatientCreate(
                full_name=full_name,
                date_of_birth=date_of_birth,
                gender=gender,
                blood_type=blood_type,
                status=status,
                room_number=room_number,
                diagnosis=diagnosis,
                admission_date=admission_date,
                contact_phone=contact_phone,
                emergency_contact=emergency_contact
            )
            
            try:
                result = self.supabase.table('patients').insert(patient_data.dict()).execute()
                if result.error:
                    print(f"Error creating patient {full_name}: {result.error}")
                    continue
                
                patient_id = result.data[0]['id']
                patient_ids.append(patient_id)
                print(f"Created patient: {full_name} (ID: {patient_id})")
                
            except Exception as e:
                print(f"Error creating patient {full_name}: {str(e)}")
                continue
        
        print(f"Successfully created {len(patient_ids)} patients")
        return patient_ids
    
    async def generate_doctors(self, count: int = 10) -> List[str]:
        """Generate sample doctors"""
        print(f"Generating {count} sample doctors...")
        doctor_ids = []
        
        for i in range(count):
            first_name = random.choice(self.first_names)
            last_name = random.choice(self.last_names)
            full_name = f"Dr. {first_name} {last_name}"
            
            # Generate email
            email = f"{first_name.lower()}.{last_name.lower()}@rpmhospital.com"
            
            # Random professional data
            specialization = random.choice(self.specializations)
            department = random.choice(self.departments)
            years_of_experience = random.randint(3, 35)
            
            # Generate license number
            license_number = f"MD{random.randint(10000, 99999)}"
            
            # Generate phone
            phone = f"+1{random.randint(200, 999)}{random.randint(200, 999)}{random.randint(1000, 9999)}"
            
            doctor_data = DoctorCreate(
                full_name=full_name,
                email=email,
                phone=phone,
                specialization=specialization,
                license_number=license_number,
                status=DoctorStatus.ACTIVE,
                department=department,
                years_of_experience=years_of_experience
            )
            
            try:
                result = self.supabase.table('doctors').insert(doctor_data.dict()).execute()
                if result.error:
                    print(f"Error creating doctor {full_name}: {result.error}")
                    continue
                
                doctor_id = result.data[0]['id']
                doctor_ids.append(doctor_id)
                print(f"Created doctor: {full_name} (ID: {doctor_id})")
                
            except Exception as e:
                print(f"Error creating doctor {full_name}: {str(e)}")
                continue
        
        print(f"Successfully created {len(doctor_ids)} doctors")
        return doctor_ids
    
    async def generate_appointments(self, patient_ids: List[str], doctor_ids: List[str], count: int = 100):
        """Generate sample appointments"""
        print(f"Generating {count} sample appointments...")
        
        for i in range(count):
            # Random patient and doctor
            patient_id = random.choice(patient_ids)
            doctor_id = random.choice(doctor_ids)
            
            # Random appointment date (past 30 days to next 30 days)
            days_offset = random.randint(-30, 30)
            appointment_date = (datetime.now() + timedelta(days=days_offset)).strftime("%Y-%m-%d")
            
            # Random time
            hour = random.randint(8, 17)  # 8 AM to 5 PM
            minute = random.choice([0, 15, 30, 45])
            appointment_time = f"{hour:02d}:{minute:02d}"
            
            # Random status
            if days_offset < 0:
                # Past appointments are more likely to be completed
                status = random.choices(
                    list(AppointmentStatus),
                    weights=[0.1, 0.2, 0.6, 0.1]
                )[0]
            else:
                # Future appointments are pending or confirmed
                status = random.choices(
                    [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED],
                    weights=[0.3, 0.7]
                )[0]
            
            # Random duration
            duration_minutes = random.choice([15, 30, 45, 60])
            
            # Random notes
            notes = None
            if random.random() < 0.3:  # 30% have notes
                notes = random.choice([
                    "Regular checkup",
                    "Follow-up required",
                    "New symptoms reported",
                    "Medication review",
                    "Lab results discussion",
                    "Treatment planning"
                ])
            
            appointment_data = AppointmentCreate(
                patient_id=patient_id,
                doctor_id=doctor_id,
                appointment_date=appointment_date,
                appointment_time=appointment_time,
                status=status,
                notes=notes,
                duration_minutes=duration_minutes
            )
            
            try:
                result = self.supabase.table('appointments').insert(appointment_data.dict()).execute()
                if result.error:
                    print(f"Error creating appointment: {result.error}")
                    continue
                
                print(f"Created appointment: {appointment_date} {appointment_time}")
                
            except Exception as e:
                print(f"Error creating appointment: {str(e)}")
                continue
        
        print(f"Successfully created appointments")
    
    async def generate_vitals(self, patient_ids: List[str], readings_per_patient: int = 20):
        """Generate sample vitals readings"""
        print(f"Generating {readings_per_patient} vitals readings per patient...")
        
        for patient_id in patient_ids:
            # Get patient info to determine baseline vitals
            patient_result = self.supabase.table('patients').select('*').eq('id', patient_id).single().execute()
            if patient_result.error:
                print(f"Error getting patient {patient_id}: {patient_result.error}")
                continue
            
            patient = patient_result.data
            
            # Generate vitals over time
            for i in range(readings_per_patient):
                # Random timestamp (last 7 days)
                hours_ago = random.randint(0, 168)  # 0-168 hours = 7 days
                timestamp = (datetime.now() - timedelta(hours=hours_ago)).isoformat()
                
                # Generate realistic vitals based on patient status
                if patient['status'] == PatientStatus.CRITICAL:
                    heart_rate = random.randint(110, 140)
                    spo2 = random.randint(85, 94)
                    systolic_bp = random.randint(160, 190)
                    diastolic_bp = random.randint(100, 120)
                    temperature = round(random.uniform(38.0, 40.0), 1)
                    respiratory_rate = random.randint(24, 35)
                elif patient['status'] == PatientStatus.WARNING:
                    heart_rate = random.randint(90, 110)
                    spo2 = random.randint(94, 97)
                    systolic_bp = random.randint(140, 160)
                    diastolic_bp = random.randint(85, 100)
                    temperature = round(random.uniform(37.0, 38.5), 1)
                    respiratory_rate = random.randint(20, 24)
                else:  # STABLE
                    heart_rate = random.randint(60, 90)
                    spo2 = random.randint(97, 100)
                    systolic_bp = random.randint(110, 140)
                    diastolic_bp = random.randint(70, 85)
                    temperature = round(random.uniform(36.0, 37.5), 1)
                    respiratory_rate = random.randint(12, 20)
                
                vitals_data = VitalsCreate(
                    patient_id=patient_id,
                    heart_rate=heart_rate,
                    spo2=spo2,
                    systolic_bp=systolic_bp,
                    diastolic_bp=diastolic_bp,
                    temperature=temperature,
                    respiratory_rate=respiratory_rate,
                    timestamp=timestamp
                )
                
                try:
                    result = self.supabase.table('vitals').insert(vitals_data.dict()).execute()
                    if result.error:
                        print(f"Error creating vitals for patient {patient_id}: {result.error}")
                        continue
                    
                except Exception as e:
                    print(f"Error creating vitals for patient {patient_id}: {str(e)}")
                    continue
        
        print(f"Successfully created vitals readings")
    
    async def generate_alerts(self, patient_ids: List[str], alerts_per_patient: int = 3):
        """Generate sample alerts"""
        print(f"Generating {alerts_per_patient} alerts per patient...")
        
        for patient_id in patient_ids:
            # Get patient info
            patient_result = self.supabase.table('patients').select('*').eq('id', patient_id).single().execute()
            if patient_result.error:
                continue
            
            patient = patient_result.data
            
            for i in range(alerts_per_patient):
                # Random timestamp (last 7 days)
                hours_ago = random.randint(0, 168)
                created_at = (datetime.now() - timedelta(hours=hours_ago)).isoformat()
                
                # Generate alert based on patient status
                if patient['status'] == PatientStatus.CRITICAL:
                    severity = random.choices(
                        list(AlertSeverity),
                        weights=[0.7, 0.25, 0.05]  # More critical alerts
                    )[0]
                elif patient['status'] == PatientStatus.WARNING:
                    severity = random.choices(
                        list(AlertSeverity),
                        weights=[0.2, 0.6, 0.2]  # More warning alerts
                    )[0]
                else:  # STABLE
                    severity = random.choices(
                        list(AlertSeverity),
                        weights=[0.05, 0.3, 0.65]  # More info alerts
                    )[0]
                
                # Random alert message
                message = random.choice(self.alert_messages)
                
                # Generate title based on severity
                if severity == AlertSeverity.CRITICAL:
                    title = random.choice([
                        "Critical Alert", "Emergency", "Immediate Attention Required",
                        "Patient Critical", "Life-threatening Condition"
                    ])
                elif severity == AlertSeverity.WARNING:
                    title = random.choice([
                        "Warning", "Attention Needed", "Monitor Closely",
                        "Abnormal Reading", "Patient Warning"
                    ])
                else:
                    title = random.choice([
                        "Information", "Routine Check", "Status Update",
                        "Normal Reading", "Patient Status"
                    ])
                
                # Random vital information (50% chance)
                vital_type = None
                vital_value = None
                threshold_breached = None
                
                if random.random() < 0.5:
                    vital_types = ["heart_rate", "spo2", "systolic_bp", "temperature", "respiratory_rate"]
                    vital_type = random.choice(vital_types)
                    
                    # Generate value and threshold
                    if vital_type == "heart_rate":
                        vital_value = random.randint(110, 150)
                        threshold_breached = 100
                    elif vital_type == "spo2":
                        vital_value = random.randint(85, 94)
                        threshold_breached = 95
                    elif vital_type == "systolic_bp":
                        vital_value = random.randint(160, 200)
                        threshold_breached = 140
                    elif vital_type == "temperature":
                        vital_value = round(random.uniform(38.5, 40.5), 1)
                        threshold_breached = 38.0
                    else:  # respiratory_rate
                        vital_value = random.randint(25, 40)
                        threshold_breached = 24
                
                alert_data = {
                    "patient_id": patient_id,
                    "severity": severity,
                    "title": title,
                    "message": message,
                    "vital_type": vital_type,
                    "vital_value": vital_value,
                    "threshold_breached": threshold_breached,
                    "created_at": created_at
                }
                
                try:
                    result = self.supabase.table('alerts').insert(alert_data).execute()
                    if result.error:
                        print(f"Error creating alert for patient {patient_id}: {result.error}")
                        continue
                    
                except Exception as e:
                    print(f"Error creating alert for patient {patient_id}: {str(e)}")
                    continue
        
        print(f"Successfully created alerts")
    
    async def generate_all_data(self):
        """Generate all sample data"""
        print("Starting sample data generation...")
        
        # Check environment variables
        import os
        if not os.getenv('SUPABASE_URL') or not os.getenv('SUPABASE_SERVICE_ROLE_KEY'):
            print("Missing Supabase environment variables. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")
            return False
        
        try:
            # Generate in order: doctors -> patients -> appointments -> vitals -> alerts
            doctor_ids = await self.generate_doctors(count=10)
            patient_ids = await self.generate_patients(count=50)
            await self.generate_appointments(patient_ids, doctor_ids, count=100)
            await self.generate_vitals(patient_ids, readings_per_patient=20)
            await self.generate_alerts(patient_ids, alerts_per_patient=3)
            
            print("Sample data generation completed successfully!")
            return True
            
        except Exception as e:
            print(f"Sample data generation failed: {str(e)}")
            return False

async def main():
    """Main function"""
    generator = SampleDataGenerator()
    success = await generator.generate_all_data()
    return success

if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
