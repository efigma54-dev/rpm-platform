"""
Seed script: generates 30 days of realistic vitals for all patients.
Run: python scripts/seed_vitals.py
"""
import os
import random
import math
from datetime import datetime, timedelta
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

supabase = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SERVICE_KEY"]
)


def generate_reading(patient_status: str, hour_offset: float) -> dict:
    """Generate a realistic vital reading with time-of-day variation."""
    # Circadian rhythm factor (lowest at 3am, highest at 3pm)
    circadian = math.sin((hour_offset % 24 - 6) * math.pi / 12) * 0.1

    # Base vitals ± noise by status
    noise = {"stable": 1.0, "warning": 2.5, "critical": 4.0}.get(patient_status, 1.0)

    hr  = 72  + circadian * 10 + random.gauss(0, noise * 3)
    sp  = 97  - circadian * 1  + random.gauss(0, noise * 0.5)
    sbp = 118 + circadian * 5  + random.gauss(0, noise * 4)
    dbp = 75  + circadian * 3  + random.gauss(0, noise * 3)
    tmp = 36.6 + random.gauss(0, noise * 0.15)
    rr  = 15  + random.gauss(0, noise * 1)

    # Inject anomalies for warning/critical patients
    if patient_status == "warning" and random.random() < 0.05:
        sp -= random.uniform(3, 6)
        hr += random.uniform(10, 20)

    if patient_status == "critical" and random.random() < 0.1:
        sp -= random.uniform(5, 10)
        hr += random.uniform(20, 40)
        sbp += random.uniform(20, 40)

    return {
        "heart_rate":        round(max(30, min(200, hr)), 1),
        "spo2":              round(max(80, min(100, sp)), 1),
        "systolic_bp":       round(max(70, min(220, sbp)), 1),
        "diastolic_bp":      round(max(40, min(130, dbp)), 1),
        "temperature":       round(max(35, min(42, tmp)), 1),
        "respiratory_rate":  round(max(8, min(40, rr)), 1),
    }


def main():
    # Get all patients
    result = supabase.table("patients").select("id, status").execute()
    patients = result.data

    if not patients:
        print("❌ No patients found. Run schema SQL first.")
        return

    print(f"📊 Seeding vitals for {len(patients)} patients...")

    now = datetime.utcnow()
    batch = []

    for patient in patients:
        # One reading every 5 minutes for 30 days = 8640 readings/patient
        for i in range(8640):
            ts = now - timedelta(minutes=5 * (8640 - i))
            reading = generate_reading(patient["status"], ts.hour + ts.minute / 60)
            batch.append({
                "patient_id": patient["id"],
                "timestamp": ts.isoformat() + "Z",
                **reading,
            })

        # Insert in batches of 500
        for j in range(0, len(batch), 500):
            supabase.table("vitals").insert(batch[j:j+500]).execute()
            print(f"  ✅ Patient {patient['id'][:8]}... — {min(j+500, len(batch))}/{len(batch)} rows")
        batch = []

    print("🎉 Seed complete!")


if __name__ == "__main__":
    main()
