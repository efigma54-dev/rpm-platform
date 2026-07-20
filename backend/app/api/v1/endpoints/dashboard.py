"""
Dashboard API Endpoints
Complete role-based dashboard system with real-time analytics
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional, Dict, Any
from datetime import datetime, date, timedelta
from app.db import get_database, get_supabase
from app.api.v1.dependencies import get_current_user, get_patient_user, get_doctor_user, get_nurse_user, get_admin_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/patient")
async def get_patient_dashboard(
    current_user: dict = Depends(get_patient_user)
):
    """
    Get patient dashboard with appointments and personal information
    """
    try:
        supabase = get_supabase()
        user_id = current_user.get('id')
        
        # Get patient profile
        patient_result = supabase.table('patients').select(
            """
            *,
            users!inner(first_name, last_name, email, phone)
            """
        ).eq('user_id', user_id).execute()
        
        if not patient_result.data:
            raise HTTPException(status_code=404, detail="Patient profile not found")
        
        patient = patient_result.data[0]
        
        # Get upcoming appointments
        today = date.today().isoformat()
        upcoming_result = supabase.table('appointments').select(
            """
            *,
            doctors!inner(specialization, users!inner(first_name, last_name))
            """
        ).eq('patient_id', patient['id']).gte('appointment_date', today).neq('status', 'cancelled').order('appointment_date', asc=True).order('appointment_time', asc=True).limit(5).execute()
        
        # Get appointment history (last 10)
        history_result = supabase.table('appointments').select(
            """
            *,
            doctors!inner(specialization, users!inner(first_name, last_name))
            """
        ).eq('patient_id', patient['id']).lt('appointment_date', today).order('appointment_date', desc=True).limit(10).execute()
        
        # Get recent vitals
        vitals_result = supabase.table('vitals').select('*').eq('patient_id', patient['id']).order('recorded_at', desc=True).limit(5).execute()
        
        # Get unread alerts
        alerts_result = supabase.table('alerts').select('*').eq('patient_id', patient['id']).eq('is_read', False).order('created_at', desc=True).limit(5).execute()
        
        return {
            "patient": {
                "id": patient['id'],
                "name": f"{patient.get('users', [{}])[0].get('first_name', '')} {patient.get('users', [{}])[0].get('last_name', '')}".strip(),
                "email": patient.get('users', [{}])[0].get('email'),
                "phone": patient.get('users', [{}])[0].get('phone'),
                "medical_record_number": patient['medical_record_number'],
                "blood_type": patient.get('blood_type'),
                "emergency_contact": {
                    "name": patient.get('emergency_contact_name'),
                    "phone": patient.get('emergency_contact_phone'),
                    "relation": patient.get('emergency_contact_relation')
                }
            },
            "upcoming_appointments": upcoming_result.data,
            "appointment_history": history_result.data,
            "recent_vitals": vitals_result.data,
            "unread_alerts": alerts_result.data,
            "statistics": {
                "total_appointments": len(history_result.data) + len(upcoming_result.data),
                "upcoming_count": len(upcoming_result.data),
                "completed_count": len([a for a in history_result.data if a.get('status') == 'completed']),
                "cancelled_count": len([a for a in history_result.data if a.get('status') == 'cancelled'])
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting patient dashboard: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/doctor")
async def get_doctor_dashboard(
    current_user: dict = Depends(get_doctor_user)
):
    """
    Get doctor dashboard with appointments and patient information
    """
    try:
        supabase = get_supabase()
        user_id = current_user.get('id')
        
        # Get doctor profile
        doctor_result = supabase.table('doctors').select(
            """
            *,
            users!inner(first_name, last_name, email)
            """
        ).eq('user_id', user_id).execute()
        
        if not doctor_result.data:
            raise HTTPException(status_code=404, detail="Doctor profile not found")
        
        doctor = doctor_result.data[0]
        
        # Get today's appointments
        today = date.today().isoformat()
        today_result = supabase.table('appointments').select(
            """
            *,
            patients!inner(medical_record_number, users!inner(first_name, last_name, phone))
            """
        ).eq('doctor_id', doctor['id']).eq('appointment_date', today).order('appointment_time', asc=True).execute()
        
        # Get upcoming appointments (next 7 days)
        next_week = (date.today() + timedelta(days=7)).isoformat()
        upcoming_result = supabase.table('appointments').select(
            """
            *,
            patients!inner(medical_record_number, users!inner(first_name, last_name, phone))
            """
        ).eq('doctor_id', doctor['id']).gte('appointment_date', today).lte('appointment_date', next_week).neq('status', 'cancelled').order('appointment_date', asc=True).order('appointment_time', asc=True).execute()
        
        # Get recent appointments (last 7 days)
        last_week = (date.today() - timedelta(days=7)).isoformat()
        recent_result = supabase.table('appointments').select(
            """
            *,
            patients!inner(medical_record_number, users!inner(first_name, last_name, phone))
            """
        ).eq('doctor_id', doctor['id']).gte('appointment_date', last_week).lt('appointment_date', today).order('appointment_date', desc=True).execute()
        
        # Get unread alerts
        alerts_result = supabase.table('alerts').select('*').eq('doctor_id', doctor['id']).eq('is_read', False).order('created_at', desc=True).limit(5).execute()
        
        return {
            "doctor": {
                "id": doctor['id'],
                "name": f"{doctor.get('users', [{}])[0].get('first_name', '')} {doctor.get('users', [{}])[0].get('last_name', '')}".strip(),
                "email": doctor.get('users', [{}])[0].get('email'),
                "specialization": doctor['specialization'],
                "department": doctor.get('department'),
                "consultation_fee": doctor.get('consultation_fee', 0.0),
                "available_time": {
                    "start": doctor.get('available_time_start', '09:00'),
                    "end": doctor.get('available_time_end', '17:00')
                }
            },
            "today_appointments": today_result.data,
            "upcoming_appointments": upcoming_result.data,
            "recent_appointments": recent_result.data,
            "unread_alerts": alerts_result.data,
            "statistics": {
                "today_count": len(today_result.data),
                "upcoming_count": len(upcoming_result.data),
                "recent_completed": len([a for a in recent_result.data if a.get('status') == 'completed']),
                "total_patients": len(set(a.get('patient_id') for a in recent_result.data + upcoming_result.data))
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting doctor dashboard: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/nurse")
async def get_nurse_dashboard(
    current_user: dict = Depends(get_nurse_user)
):
    """
    Get nurse dashboard with assigned patients and tasks
    """
    try:
        supabase = get_supabase()
        user_id = current_user.get('id')
        
        # Get nurse profile
        nurse_result = supabase.table('nurses').select(
            """
            *,
            users!inner(first_name, last_name, email)
            """
        ).eq('user_id', user_id).execute()
        
        if not nurse_result.data:
            raise HTTPException(status_code=404, detail="Nurse profile not found")
        
        nurse = nurse_result.data[0]
        
        # Get assigned patients (through doctor assignments)
        assigned_doctors = nurse.get('assigned_doctors', [])
        patients_result = supabase.table('appointments').select(
            """
            patients!inner(
                medical_record_number,
                users!inner(first_name, last_name, phone),
                vitals!inner(*)
            )
            """
        ).in_('doctor_id', assigned_doctors).gte('appointment_date', (date.today() - timedelta(days=30)).isoformat()).execute()
        
        # Get recent vitals recorded by this nurse
        vitals_result = supabase.table('vitals').select(
            """
            *,
            patients!inner(medical_record_number, users!inner(first_name, last_name))
            """
        ).eq('recorded_by', user_id).order('recorded_at', desc=True).limit(10).execute()
        
        # Get unread alerts
        alerts_result = supabase.table('alerts').select('*').eq('nurse_id', nurse['id']).eq('is_read', False).order('created_at', desc=True).limit(5).execute()
        
        return {
            "nurse": {
                "id": nurse['id'],
                "name": f"{nurse.get('users', [{}])[0].get('first_name', '')} {nurse.get('users', [{}])[0].get('last_name', '')}".strip(),
                "email": nurse.get('users', [{}])[0].get('email'),
                "department": nurse.get('department'),
                "specialization": nurse.get('specialization'),
                "shift_type": nurse.get('shift_type'),
                "assigned_doctors": assigned_doctors
            },
            "assigned_patients": patients_result.data,
            "recent_vitals": vitals_result.data,
            "unread_alerts": alerts_result.data,
            "statistics": {
                "assigned_patients_count": len(set(p.get('patients', {}).get('id') for p in patients_result.data if p.get('patients'))),
                "vitals_recorded_today": len([v for v in vitals_result.data if v.get('recorded_at', '').startswith(date.today().isoformat())]),
                "unread_alerts_count": len(alerts_result.data)
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting nurse dashboard: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/admin")
async def get_admin_dashboard(
    current_user: dict = Depends(get_admin_user)
):
    """
    Get comprehensive admin dashboard with system-wide statistics
    """
    try:
        supabase = get_supabase()
        
        # Get system statistics
        today = date.today().isoformat()
        
        # Total counts
        patients_result = supabase.table('patients').select('id', count='exact').execute()
        doctors_result = supabase.table('doctors').select('id', count='exact').execute()
        nurses_result = supabase.table('nurses').select('id', count='exact').execute()
        appointments_result = supabase.table('appointments').select('id', count='exact').execute()
        
        # Today's appointments
        today_appointments = supabase.table('appointments').select('id', count='exact').eq('appointment_date', today).execute()
        
        # Appointment statistics
        completed_today = supabase.table('appointments').select('id', count='exact').eq('appointment_date', today).eq('status', 'completed').execute()
        pending_today = supabase.table('appointments').select('id', count='exact').eq('appointment_date', today).eq('status', 'pending').execute()
        cancelled_today = supabase.table('appointments').select('id', count='exact').eq('appointment_date', today).eq('status', 'cancelled').execute()
        
        # Recent activity
        recent_appointments = supabase.table('appointments').select(
            """
            *,
            patients!inner(users!inner(first_name, last_name)),
            doctors!inner(users!inner(first_name, last_name))
            """
        ).gte('appointment_date', (date.today() - timedelta(days=7)).isoformat()).order('appointment_date', desc=True).limit(10).execute()
        
        # Department statistics
        dept_stats = supabase.table('doctors').select('department').execute()
        department_counts = {}
        for doctor in dept_stats.data:
            dept = doctor.get('department', 'Unassigned')
            department_counts[dept] = department_counts.get(dept, 0) + 1
        
        # Specialization statistics
        spec_stats = supabase.table('doctors').select('specialization').execute()
        specialization_counts = {}
        for doctor in spec_stats.data:
            spec = doctor.get('specialization', 'Unknown')
            specialization_counts[spec] = specialization_counts.get(spec, 0) + 1
        
        return {
            "statistics": {
                "total_patients": patients_result.count or 0,
                "total_doctors": doctors_result.count or 0,
                "total_nurses": nurses_result.count or 0,
                "total_appointments": appointments_result.count or 0,
                "today_appointments": today_appointments.count or 0,
                "completed_today": completed_today.count or 0,
                "pending_today": pending_today.count or 0,
                "cancelled_today": cancelled_today.count or 0
            },
            "recent_activity": recent_appointments.data,
            "analytics": {
                "department_distribution": department_counts,
                "specialization_distribution": specialization_counts,
                "completion_rate_today": round((completed_today.count or 0) / max(today_appointments.count or 1, 1) * 100, 2)
            },
            "alerts": {
                "critical": len([a for a in recent_appointments.data if a.get('status') == 'cancelled']),
                "warnings": len([a for a in recent_appointments.data if a.get('status') == 'pending'])
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting admin dashboard: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/realtime/updates")
async def get_realtime_updates(
    last_update: Optional[str] = Query(None, description="Last update timestamp"),
    current_user: dict = Depends(get_current_user)
):
    """
    Get real-time updates for dashboard synchronization
    """
    try:
        supabase = get_supabase()
        user_id = current_user.get('user_id') or current_user.get('id')
        user_role = current_user.get('role') or (current_user.get('user_metadata') or {}).get('role') or 'patient'
        
        # Base query
        query_filters = []
        
        if user_role == "patient":
            # Get patient's appointments and alerts
            patient_result = supabase.table('patients').select('id').eq('user_id', user_id).execute()
            if patient_result.data:
                patient_id = patient_result.data[0]['id']
                query_filters.append(f"(patient_id=eq.{patient_id})")
                query_filters.append(f"(table=eq.appointments)")
                query_filters.append(f"(table=eq.alerts&patient_id=eq.{patient_id})")
                
        elif user_role == "doctor":
            # Get doctor's appointments and alerts
            doctor_result = supabase.table('doctors').select('id').eq('user_id', user_id).execute()
            if doctor_result.data:
                doctor_id = doctor_result.data[0]['id']
                query_filters.append(f"(doctor_id=eq.{doctor_id})")
                query_filters.append(f"(table=eq.appointments)")
                query_filters.append(f"(table=eq.alerts&doctor_id=eq.{doctor_id})")
                
        elif user_role == "nurse":
            # Get nurse's alerts and vitals
            nurse_result = supabase.table('nurses').select('id').eq('user_id', user_id).execute()
            if nurse_result.data:
                nurse_id = nurse_result.data[0]['id']
                query_filters.append(f"(nurse_id=eq.{nurse_id})")
                query_filters.append(f"(table=eq.alerts)")
                query_filters.append(f"(table=eq.vitals&recorded_by=eq.{user_id})")
                
        elif user_role == "admin":
            # Admin gets all updates
            query_filters = ["(table=eq.appointments)", "(table=eq.alerts)"]
        
        # Apply time filter if provided
        if last_update:
            query_filters.append(f"(updated_at=gt.{last_update})")
        
        # Get recent updates
        updates = []
        for filter_query in query_filters:
            try:
                if "appointments" in filter_query:
                    result = supabase.table('appointments').select('*').order('updated_at', desc=True).limit(20).execute()
                    updates.extend([{"table": "appointments", "data": r} for r in result.data])
                elif "alerts" in filter_query:
                    result = supabase.table('alerts').select('*').order('created_at', desc=True).limit(20).execute()
                    updates.extend([{"table": "alerts", "data": r} for r in result.data])
                elif "vitals" in filter_query:
                    result = supabase.table('vitals').select('*').order('recorded_at', desc=True).limit(20).execute()
                    updates.extend([{"table": "vitals", "data": r} for r in result.data])
            except Exception as e:
                logger.warning(f"Error in real-time query {filter_query}: {str(e)}")
                continue
        
        return {
            "updates": updates,
            "timestamp": datetime.utcnow().isoformat(),
            "user_role": user_role
        }
        
    except Exception as e:
        logger.error(f"Error getting real-time updates: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
