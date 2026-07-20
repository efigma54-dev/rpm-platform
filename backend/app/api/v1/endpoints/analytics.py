"""
Analytics and Reporting API Endpoints
Complete analytics system for Hospital Management
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional, Dict, Any
from datetime import datetime, date, timedelta
from app.db import get_database, get_supabase
from app.api.v1.dependencies import get_current_user, get_admin_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/appointments/overview")
async def get_appointments_overview(
    date_from: Optional[date] = Query(None, description="Start date for analytics"),
    date_to: Optional[date] = Query(None, description="End date for analytics"),
    current_user: dict = Depends(get_admin_user)
):
    """
    Get comprehensive appointment analytics overview
    """
    try:
        supabase = get_supabase()
        
        # Default to last 30 days if no dates provided
        if not date_from:
            date_from = date.today() - timedelta(days=30)
        if not date_to:
            date_to = date.today()
        
        # Get appointments in date range
        appointments_result = supabase.table('appointments').select('*').gte('appointment_date', date_from.isoformat()).lte('appointment_date', date_to.isoformat()).execute()
        
        appointments = appointments_result.data
        
        # Calculate metrics
        total_appointments = len(appointments)
        completed_appointments = len([a for a in appointments if a.get('status') == 'completed'])
        cancelled_appointments = len([a for a in appointments if a.get('status') == 'cancelled'])
        pending_appointments = len([a for a in appointments if a.get('status') == 'pending'])
        confirmed_appointments = len([a for a in appointments if a.get('status') == 'confirmed'])
        no_show_appointments = len([a for a in appointments if a.get('status') == 'no_show'])
        
        # Daily breakdown
        daily_stats = {}
        for appointment in appointments:
            apt_date = appointment.get('appointment_date')
            if apt_date not in daily_stats:
                daily_stats[apt_date] = {
                    'total': 0,
                    'completed': 0,
                    'cancelled': 0,
                    'pending': 0,
                    'confirmed': 0,
                    'no_show': 0
                }
            
            daily_stats[apt_date]['total'] += 1
            status = appointment.get('status')
            if status in daily_stats[apt_date]:
                daily_stats[apt_date][status] += 1
        
        # Status distribution
        status_distribution = {
            'completed': completed_appointments,
            'cancelled': cancelled_appointments,
            'pending': pending_appointments,
            'confirmed': confirmed_appointments,
            'no_show': no_show_appointments
        }
        
        # Completion rate
        completion_rate = (completed_appointments / total_appointments * 100) if total_appointments > 0 else 0
        
        # Cancellation rate
        cancellation_rate = (cancelled_appointments / total_appointments * 100) if total_appointments > 0 else 0
        
        return {
            "period": {
                "start": date_from.isoformat(),
                "end": date_to.isoformat(),
                "days": (date_to - date_from).days + 1
            },
            "summary": {
                "total_appointments": total_appointments,
                "completed_appointments": completed_appointments,
                "cancelled_appointments": cancelled_appointments,
                "pending_appointments": pending_appointments,
                "confirmed_appointments": confirmed_appointments,
                "no_show_appointments": no_show_appointments,
                "completion_rate": round(completion_rate, 2),
                "cancellation_rate": round(cancellation_rate, 2)
            },
            "daily_breakdown": daily_stats,
            "status_distribution": status_distribution
        }
        
    except Exception as e:
        logger.error(f"Error getting appointments overview: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/doctors/performance")
async def get_doctors_performance(
    date_from: Optional[date] = Query(None, description="Start date for analytics"),
    date_to: Optional[date] = Query(None, description="End date for analytics"),
    current_user: dict = Depends(get_admin_user)
):
    """
    Get doctor performance analytics
    """
    try:
        supabase = get_supabase()
        
        # Default to last 30 days if no dates provided
        if not date_from:
            date_from = date.today() - timedelta(days=30)
        if not date_to:
            date_to = date.today()
        
        # Get appointments with doctor details
        appointments_result = supabase.table('appointments').select(
            """
            *,
            doctors!inner(specialization, users!inner(first_name, last_name))
            """
        ).gte('appointment_date', date_from.isoformat()).lte('appointment_date', date_to.isoformat()).execute()
        
        appointments = appointments_result.data
        
        # Group by doctor
        doctor_stats = {}
        for appointment in appointments:
            doctor_id = appointment.get('doctor_id')
            doctor_info = appointment.get('doctors', {})
            
            if doctor_id not in doctor_stats:
                doctor_stats[doctor_id] = {
                    'doctor_id': doctor_id,
                    'doctor_name': f"{doctor_info.get('users', {}).get('first_name', '')} {doctor_info.get('users', {}).get('last_name', '')}".strip(),
                    'specialization': doctor_info.get('specialization', 'Unknown'),
                    'total_appointments': 0,
                    'completed_appointments': 0,
                    'cancelled_appointments': 0,
                    'pending_appointments': 0,
                    'confirmed_appointments': 0,
                    'no_show_appointments': 0,
                    'revenue': 0.0
                }
            
            stats = doctor_stats[doctor_id]
            stats['total_appointments'] += 1
            
            status = appointment.get('status')
            if status in ['completed', 'cancelled', 'pending', 'confirmed', 'no_show']:
                stats[f'{status}_appointments'] += 1
            
            # Calculate revenue (assuming consultation fee from doctors table)
            if status == 'completed':
                consultation_fee = doctor_info.get('consultation_fee', 0.0)
                stats['revenue'] += consultation_fee
        
        # Calculate rates for each doctor
        for doctor_id, stats in doctor_stats.items():
            total = stats['total_appointments']
            if total > 0:
                stats['completion_rate'] = round((stats['completed_appointments'] / total) * 100, 2)
                stats['cancellation_rate'] = round((stats['cancelled_appointments'] / total) * 100, 2)
            else:
                stats['completion_rate'] = 0.0
                stats['cancellation_rate'] = 0.0
        
        # Sort by total appointments
        sorted_doctors = sorted(doctor_stats.values(), key=lambda x: x['total_appointments'], reverse=True)
        
        return {
            "period": {
                "start": date_from.isoformat(),
                "end": date_to.isoformat()
            },
            "doctor_performance": sorted_doctors,
            "summary": {
                "total_doctors": len(sorted_doctors),
                "top_performer": sorted_doctors[0] if sorted_doctors else None,
                "average_completion_rate": round(sum(d.get('completion_rate', 0) for d in sorted_doctors) / len(sorted_doctors), 2) if sorted_doctors else 0
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting doctor performance: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/patients/analytics")
async def get_patients_analytics(
    date_from: Optional[date] = Query(None, description="Start date for analytics"),
    date_to: Optional[date] = Query(None, description="End date for analytics"),
    current_user: dict = Depends(get_admin_user)
):
    """
    Get patient analytics and demographics
    """
    try:
        supabase = get_supabase()
        
        # Default to last 30 days if no dates provided
        if not date_from:
            date_from = date.today() - timedelta(days=30)
        if not date_to:
            date_to = date.today()
        
        # Get patient demographics
        patients_result = supabase.table('patients').select(
            """
            *,
            users!inner(date_of_birth, gender, city, state)
            """
        ).execute()
        
        patients = patients_result.data
        
        # Get appointment data for patients
        appointments_result = supabase.table('appointments').select('*').gte('appointment_date', date_from.isoformat()).lte('appointment_date', date_to.isoformat()).execute()
        appointments = appointments_result.data
        
        # Patient demographics analysis
        demographics = {
            'total_patients': len(patients),
            'gender_distribution': {},
            'age_distribution': {},
            'location_distribution': {},
            'blood_type_distribution': {},
            'patients_with_allergies': 0,
            'patients_with_chronic_conditions': 0
        }
        
        for patient in patients:
            user_info = patient.get('users', {})
            
            # Gender distribution
            gender = user_info.get('gender', 'unknown')
            demographics['gender_distribution'][gender] = demographics['gender_distribution'].get(gender, 0) + 1
            
            # Age distribution
            dob = user_info.get('date_of_birth')
            if dob:
                age = (date.today() - datetime.strptime(dob, '%Y-%m-%d').date()).days // 365
                age_group = f"{age // 10 * 10}-{age // 10 * 10 + 9}"
                demographics['age_distribution'][age_group] = demographics['age_distribution'].get(age_group, 0) + 1
            
            # Location distribution
            city = user_info.get('city', 'unknown')
            demographics['location_distribution'][city] = demographics['location_distribution'].get(city, 0) + 1
            
            # Blood type distribution
            blood_type = patient.get('blood_type')
            if blood_type:
                demographics['blood_type_distribution'][blood_type] = demographics['blood_type_distribution'].get(blood_type, 0) + 1
            
            # Medical conditions
            if patient.get('allergies'):
                demographics['patients_with_allergies'] += 1
            if patient.get('chronic_conditions'):
                demographics['patients_with_chronic_conditions'] += 1
        
        # Patient appointment statistics
        patient_appointment_stats = {}
        for appointment in appointments:
            patient_id = appointment.get('patient_id')
            if patient_id not in patient_appointment_stats:
                patient_appointment_stats[patient_id] = {
                    'total': 0,
                    'completed': 0,
                    'cancelled': 0
                }
            
            patient_appointment_stats[patient_id]['total'] += 1
            status = appointment.get('status')
            if status in ['completed', 'cancelled']:
                patient_appointment_stats[patient_id][status] += 1
        
        # Active patients (with appointments in period)
        active_patients = len(patient_appointment_stats)
        
        return {
            "period": {
                "start": date_from.isoformat(),
                "end": date_to.isoformat()
            },
            "demographics": demographics,
            "appointment_statistics": {
                "active_patients": active_patients,
                "total_appointments": len(appointments),
                "average_appointments_per_patient": round(len(appointments) / active_patients, 2) if active_patients > 0 else 0,
                "patient_retention": round((active_patients / len(patients)) * 100, 2) if len(patients) > 0 else 0
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting patient analytics: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/revenue/summary")
async def get_revenue_summary(
    date_from: Optional[date] = Query(None, description="Start date for analytics"),
    date_to: Optional[date] = Query(None, description="End date for analytics"),
    current_user: dict = Depends(get_admin_user)
):
    """
    Get revenue analytics and summary
    """
    try:
        supabase = get_supabase()
        
        # Default to last 30 days if no dates provided
        if not date_from:
            date_from = date.today() - timedelta(days=30)
        if not date_to:
            date_to = date.today()
        
        # Get completed appointments with doctor fees
        appointments_result = supabase.table('appointments').select(
            """
            *,
            doctors!inner(consultation_fee, specialization)
            """
        ).gte('appointment_date', date_from.isoformat()).lte('appointment_date', date_to.isoformat()).eq('status', 'completed').execute()
        
        appointments = appointments_result.data
        
        # Calculate revenue by different dimensions
        total_revenue = 0.0
        revenue_by_date = {}
        revenue_by_specialization = {}
        revenue_by_doctor = {}
        
        for appointment in appointments:
            doctor_info = appointment.get('doctors', {})
            consultation_fee = doctor_info.get('consultation_fee', 0.0)
            specialization = doctor_info.get('specialization', 'Unknown')
            doctor_id = appointment.get('doctor_id')
            apt_date = appointment.get('appointment_date')
            
            total_revenue += consultation_fee
            
            # Revenue by date
            if apt_date not in revenue_by_date:
                revenue_by_date[apt_date] = 0.0
            revenue_by_date[apt_date] += consultation_fee
            
            # Revenue by specialization
            if specialization not in revenue_by_specialization:
                revenue_by_specialization[specialization] = 0.0
            revenue_by_specialization[specialization] += consultation_fee
            
            # Revenue by doctor
            if doctor_id not in revenue_by_doctor:
                revenue_by_doctor[doctor_id] = {
                    'doctor_id': doctor_id,
                    'consultation_fee': consultation_fee,
                    'total_revenue': 0.0,
                    'appointment_count': 0
                }
            revenue_by_doctor[doctor_id]['total_revenue'] += consultation_fee
            revenue_by_doctor[doctor_id]['appointment_count'] += 1
        
        # Sort revenue by doctor
        sorted_doctor_revenue = sorted(revenue_by_doctor.values(), key=lambda x: x['total_revenue'], reverse=True)
        
        return {
            "period": {
                "start": date_from.isoformat(),
                "end": date_to.isoformat()
            },
            "summary": {
                "total_revenue": round(total_revenue, 2),
                "total_completed_appointments": len(appointments),
                "average_revenue_per_appointment": round(total_revenue / len(appointments), 2) if len(appointments) > 0 else 0,
                "daily_average_revenue": round(total_revenue / ((date_to - date_from).days + 1), 2) if date_to > date_from else 0
            },
            "revenue_by_date": revenue_by_date,
            "revenue_by_specialization": revenue_by_specialization,
            "top_earning_doctors": sorted_doctor_revenue[:10]
        }
        
    except Exception as e:
        logger.error(f"Error getting revenue summary: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/system/health")
async def get_system_health(
    current_user: dict = Depends(get_admin_user)
):
    """
    Get system health and performance metrics
    """
    try:
        supabase = get_supabase()
        
        today = date.today()
        last_7_days = (today - timedelta(days=7)).isoformat()
        last_30_days = (today - timedelta(days=30)).isoformat()
        
        # User activity metrics
        total_users = supabase.table('users').select('id', count='exact').execute()
        active_users_7d = supabase.table('users').select('id', count='exact').gte('last_login', last_7_days).execute()
        active_users_30d = supabase.table('users').select('id', count='exact').gte('last_login', last_30_days).execute()
        
        # Appointment trends
        appointments_today = supabase.table('appointments').select('id', count='exact').eq('appointment_date', today.isoformat()).execute()
        appointments_7d = supabase.table('appointments').select('id', count='exact').gte('appointment_date', last_7_days).execute()
        appointments_30d = supabase.table('appointments').select('id', count='exact').gte('appointment_date', last_30_days).execute()
        
        # System alerts
        critical_alerts = supabase.table('alerts').select('id', count='exact').eq('priority', 'critical').eq('is_read', False).execute()
        high_alerts = supabase.table('alerts').select('id', count='exact').eq('priority', 'high').eq('is_read', False).execute()
        
        # Database performance indicators (simplified)
        total_records = (
            (total_users.count or 0) +
            (supabase.table('patients').select('id', count='exact').execute().count or 0) +
            (supabase.table('doctors').select('id', count='exact').execute().count or 0) +
            (supabase.table('nurses').select('id', count='exact').execute().count or 0) +
            (supabase.table('appointments').select('id', count='exact').execute().count or 0)
        )
        
        return {
            "timestamp": datetime.utcnow().isoformat(),
            "user_metrics": {
                "total_users": total_users.count or 0,
                "active_users_last_7_days": active_users_7d.count or 0,
                "active_users_last_30_days": active_users_30d.count or 0,
                "activity_rate": round((active_users_7d.count or 0) / max(total_users.count or 1, 1) * 100, 2)
            },
            "appointment_metrics": {
                "appointments_today": appointments_today.count or 0,
                "appointments_last_7_days": appointments_7d.count or 0,
                "appointments_last_30_days": appointments_30d.count or 0,
                "daily_average_7d": round((appointments_7d.count or 0) / 7, 2),
                "daily_average_30d": round((appointments_30d.count or 0) / 30, 2)
            },
            "alert_metrics": {
                "critical_unread": critical_alerts.count or 0,
                "high_unread": high_alerts.count or 0,
                "total_unread": (critical_alerts.count or 0) + (high_alerts.count or 0)
            },
            "system_metrics": {
                "total_database_records": total_records,
                "estimated_storage_mb": round(total_records * 0.001, 2),  # Rough estimate
                "uptime_percentage": 99.9  # Placeholder - would come from monitoring system
            },
            "health_status": {
                "overall": "healthy" if (critical_alerts.count or 0) == 0 else "warning",
                "factors": {
                    "user_activity": "healthy" if (active_users_7d.count or 0) > (total_users.count or 1) * 0.1 else "warning",
                    "appointment_volume": "healthy" if (appointments_today.count or 0) > 0 else "warning",
                    "alert_level": "healthy" if (critical_alerts.count or 0) == 0 else "critical"
                }
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting system health: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
