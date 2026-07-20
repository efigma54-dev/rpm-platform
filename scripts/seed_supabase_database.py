#!/usr/bin/env python3
"""
Supabase Database Seeding Script
Populates Supabase database with initial patient data, vitals, and alerts
"""
import os
import sys
import json
import time
import random
from datetime import datetime, timedelta
from typing import Dict, List, Any

# Add backend to path
sys.path.append(str(os.path.dirname(os.path.dirname(__file__)) + "/backend"))

try:
    from supabase import create_client
except ImportError:
    print("❌ Supabase client not installed. Run: pip install supabase")
    sys.exit(1)

class SupabaseSeeder:
    """Database seeder for Supabase"""
    
    def __init__(self, supabase_url: str, supabase_key: str):
        self.client = create_client(supabase_url, supabase_key)
        self.patients_data = []
        self.vitals_data = []
        self.alerts_data = []
        
    def generate_patients_data(self) -> List[Dict]:
        """Generate realistic patient data"""
        first_names = ["Raj", "Priya", "Arun", "Sunita", "Mohammed", "Anita", "Vikram", "Meera", 
                       "Rahul", "Kavita", "Sanjay", "Lakshmi", "Arjun", "Divya", "Rohit"]
        last_names = ["Patel", "Sharma", "Kumar", "Desai", "Khan", "Reddy", "Singh", "Joshi",
                      "Verma", "Nair", "Gupta", "Rao", "Mehta", "Patel", "Sharma"]
        
        blood_types = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
        statuses = ["stable", "warning", "critical", "inactive"]
        genders = ["male", "female"]
        
        diagnoses = [
            "Hypertension, T2DM",
            "COPD, Heart Failure", 
            "Acute MI post-intervention",
            "Post-surgery recovery",
            "Chronic Kidney Disease",
            "Pneumonia, Sepsis",
            "Diabetes Management",
            "Cardiac Arrhythmia",
            "Appendectomy Recovery",
            "Respiratory Failure",
            "Hypertension Monitoring",
            "Stroke Recovery",
            "Orthopedic Surgery",
            "Kidney Infection",
            "Gastroenteritis"
        ]
        
        patients = []
        for i in range(15):
            patient = {
                "full_name": f"{random.choice(first_names)} {random.choice(last_names)}",
                "date_of_birth": self.random_date(1940, 1990).strftime("%Y-%m-%d"),
                "gender": random.choice(genders),
                "blood_type": random.choice(blood_types),
                "status": random.choice(statuses),
                "room_number": f"{'ICU' if random.random() > 0.5 else 'Ward'}-{random.randint(100, 999)}",
                "diagnosis": random.choice(diagnoses),
                "admission_date": self.random_date(datetime.now() - timedelta(days=30), datetime.now()).strftime("%Y-%m-%d"),
                "contact_phone": f"+91{random.randint(9000000000, 9999999999)}",
                "emergency_contact": f"+91{random.randint(9000000000, 9999999999)}"
            }
            patients.append(patient)
            
        return patients
    
    def generate_vitals_data(self, patients: List[Dict]) -> List[Dict]:
        """Generate realistic vital readings for patients"""
        vitals = []
        
        for patient in patients:
            # Generate vitals for the last 24 hours (one reading every hour)
            for hours_ago in range(24, 0, -1):
                timestamp = datetime.now() - timedelta(hours=hours_ago)
                
                # Generate realistic vitals based on patient status
                if patient["status"] == "critical":
                    heart_rate = random.randint(85, 140)
                    spo2 = random.randint(85, 95)
                    systolic_bp = random.randint(140, 180)
                    diastolic_bp = random.randint(90, 110)
                    temperature = round(random.uniform(37.5, 39.5), 1)
                    respiratory_rate = random.randint(20, 30)
                elif patient["status"] == "warning":
                    heart_rate = random.randint(70, 110)
                    spo2 = random.randint(92, 98)
                    systolic_bp = random.randint(120, 150)
                    diastolic_bp = random.randint(80, 95)
                    temperature = round(random.uniform(37.0, 38.5), 1)
                    respiratory_rate = random.randint(16, 24)
                else:  # stable
                    heart_rate = random.randint(60, 90)
                    spo2 = random.randint(95, 100)
                    systolic_bp = random.randint(110, 130)
                    diastolic_bp = random.randint(70, 85)
                    temperature = round(random.uniform(36.1, 37.5), 1)
                    respiratory_rate = random.randint(12, 20)
                
                vital = {
                    "patient_id": patient["id"],  # Will be set after patient insertion
                    "timestamp": timestamp.isoformat(),
                    "heart_rate": heart_rate,
                    "spo2": spo2,
                    "systolic_bp": systolic_bp,
                    "diastolic_bp": diastolic_bp,
                    "temperature": temperature,
                    "respiratory_rate": respiratory_rate
                }
                vitals.append(vital)
                
        return vitals
    
    def generate_alerts_data(self, patients: List[Dict]) -> List[Dict]:
        """Generate realistic alerts for patients"""
        alerts = []
        
        alert_templates = [
            {
                "severity": "critical",
                "title": "Low SpO₂ Detected",
                "message": "SpO₂ dropped to {value}% — below critical threshold of 90%. Immediate intervention required.",
                "vital_type": "spo2",
                "threshold": 90
            },
            {
                "severity": "critical",
                "title": "High Blood Pressure",
                "message": "Blood pressure at {value}/{diastolic} mmHg - critically elevated.",
                "vital_type": "systolic_bp",
                "threshold": 160
            },
            {
                "severity": "warning",
                "title": "Elevated Heart Rate",
                "message": "Heart rate at {value} bpm, exceeding warning threshold. Monitor closely.",
                "vital_type": "heart_rate",
                "threshold": 100
            },
            {
                "severity": "warning",
                "title": "Elevated Temperature",
                "message": "Temperature at {value}°C - above normal range.",
                "vital_type": "temperature",
                "threshold": 38.0
            },
            {
                "severity": "info",
                "title": "Scheduled Medication Due",
                "message": "Medication due in 30 minutes. Please prepare dosage."
            }
        ]
        
        # Generate alerts for critical and warning patients
        for patient in patients:
            if patient["status"] in ["critical", "warning"]:
                # Generate 1-3 alerts per patient
                num_alerts = random.randint(1, 3)
                
                for _ in range(num_alerts):
                    template = random.choice(alert_templates)
                    
                    # Generate alert timestamp within last 6 hours
                    hours_ago = random.randint(0, 6)
                    timestamp = datetime.now() - timedelta(hours=hours_ago)
                    
                    alert = {
                        "patient_id": patient["id"],  # Will be set after patient insertion
                        "severity": template["severity"],
                        "status": "active",
                        "title": template["title"],
                        "message": template["message"],
                        "vital_type": template.get("vital_type"),
                        "threshold_breached": template.get("threshold"),
                        "created_at": timestamp.isoformat()
                    }
                    alerts.append(alert)
                    
        return alerts
    
    def random_date(self, start_year: int, end_year: int) -> datetime:
        """Generate random date between years"""
        start_date = datetime(start_year, 1, 1)
        end_date = datetime(end_year, 12, 31)
        time_between = end_date - start_date
        random_days = random.randrange(time_between.days)
        return start_date + timedelta(days=random_days)
    
    def seed_patients(self) -> List[str]:
        """Insert patients into database"""
        print("📝 Seeding patients...")
        
        try:
            # Clear existing patients
            self.client.from_("patients").delete().neq("id", "").execute()
            
            # Insert new patients
            result = self.client.from_("patients").insert(self.patients_data).execute()
            
            if result.data:
                patient_ids = [p["id"] for p in result.data]
                print(f"✅ Successfully seeded {len(patient_ids)} patients")
                return result.data
            else:
                print("❌ Failed to seed patients")
                return []
                
        except Exception as e:
            print(f"❌ Error seeding patients: {str(e)}")
            return []
    
    def seed_vitals(self, patients: List[Dict]):
        """Insert vitals into database"""
        print("💓 Seeding vitals...")
        
        try:
            # Clear existing vitals
            self.client.from_("vitals").delete().neq("id", "").execute()
            
            # Generate vitals with correct patient_ids
            vitals_with_ids = []
            for vital in self.vitals_data:
                # Find matching patient
                matching_patient = next((p for p in patients if p["full_name"] == vital["full_name"]), None)
                if matching_patient:
                    vital_copy = vital.copy()
                    vital_copy["patient_id"] = matching_patient["id"]
                    del vital_copy["full_name"]  # Remove temporary field
                    vitals_with_ids.append(vital_copy)
            
            # Insert vitals in batches
            batch_size = 100
            for i in range(0, len(vitals_with_ids), batch_size):
                batch = vitals_with_ids[i:i+batch_size]
                result = self.client.from_("vitals").insert(batch).execute()
                
            print(f"✅ Successfully seeded {len(vitals_with_ids)} vital readings")
            
        except Exception as e:
            print(f"❌ Error seeding vitals: {str(e)}")
    
    def seed_alerts(self, patients: List[Dict]):
        """Insert alerts into database"""
        print("🚨 Seeding alerts...")
        
        try:
            # Clear existing alerts
            self.client.from_("alerts").delete().neq("id", "").execute()
            
            # Generate alerts with correct patient_ids
            alerts_with_ids = []
            for alert in self.alerts_data:
                # Find matching patient
                matching_patient = next((p for p in patients if p["full_name"] == alert["full_name"]), None)
                if matching_patient:
                    alert_copy = alert.copy()
                    alert_copy["patient_id"] = matching_patient["id"]
                    del alert_copy["full_name"]  # Remove temporary field
                    alerts_with_ids.append(alert_copy)
            
            # Insert alerts
            result = self.client.from_("alerts").insert(alerts_with_ids).execute()
            
            if result.data:
                print(f"✅ Successfully seeded {len(result.data)} alerts")
            else:
                print("❌ Failed to seed alerts")
                
        except Exception as e:
            print(f"❌ Error seeding alerts: {str(e)}")
    
    def run_seeding(self):
        """Run complete database seeding"""
        print("🌱 Starting Supabase Database Seeding")
        print("=" * 50)
        
        # Generate data
        print("📊 Generating data...")
        self.patients_data = self.generate_patients_data()
        self.vitals_data = self.generate_vitals_data(self.patients_data)
        self.alerts_data = self.generate_alerts_data(self.patients_data)
        
        print(f"Generated {len(self.patients_data)} patients")
        print(f"Generated {len(self.vitals_data)} vital readings")
        print(f"Generated {len(self.alerts_data)} alerts")
        
        # Seed database
        patients = self.seed_patients()
        if patients:
            self.seed_vitals(patients)
            self.seed_alerts(patients)
        
        print("\n🎉 Database seeding completed!")
        print("=" * 50)

def main():
    """Main function"""
    # Get Supabase credentials from environment or user input
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_SERVICE_KEY")
    
    if not supabase_url:
        supabase_url = input("Enter Supabase URL: ").strip()
    
    if not supabase_key:
        supabase_key = input("Enter Supabase Service Key: ").strip()
    
    if not supabase_url or not supabase_key:
        print("❌ Supabase URL and Service Key are required")
        sys.exit(1)
    
    # Run seeder
    seeder = SupabaseSeeder(supabase_url, supabase_key)
    seeder.run_seeding()

if __name__ == "__main__":
    main()
