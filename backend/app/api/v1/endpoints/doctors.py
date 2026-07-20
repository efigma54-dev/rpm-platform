"""
Doctor Management API Endpoints
Complete doctor registration, management, and profile system
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from datetime import datetime
from app.db import get_database
from app.api.v1.dependencies import get_current_user, get_admin_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def list_doctors(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    specialization: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """
    List doctors with filtering options
    """
    try:
        db = get_database()
        
        # Build SQL query
        query = """
            SELECT d.*, u.first_name, u.last_name, u.email, u.phone
            FROM doctors d
            INNER JOIN users u ON d.user_id = u.id
            WHERE 1=1
        """
        params = []
        
        # Apply filters
        if search:
            query += " AND (d.medical_license_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR d.specialization LIKE ?)"
            search_param = f"%{search}%"
            params.extend([search_param, search_param, search_param, search_param])
        
        if specialization:
            query += " AND d.specialization = ?"
            params.append(specialization)
        
        # Apply pagination and ordering
        query += " ORDER BY d.created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, skip])
        
        # Execute query
        result = db.execute_query(query, tuple(params))
        
        # Get total count
        count_query = "SELECT COUNT(*) as total FROM doctors d INNER JOIN users u ON d.user_id = u.id WHERE 1=1"
        count_params = []
        
        if search:
            count_query += " AND (d.medical_license_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR d.specialization LIKE ?)"
            search_param = f"%{search}%"
            count_params.extend([search_param, search_param, search_param, search_param])
        
        if specialization:
            count_query += " AND d.specialization = ?"
            count_params.append(specialization)
        
        count_result = db.execute_single(count_query, tuple(count_params))
        total = count_result['total'] if count_result else 0
        
        return {
            'data': result,
            'total': total,
            'skip': skip,
            'limit': limit
        }
        
    except Exception as e:
        logger.error(f"Error listing doctors: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{doctor_id}/availability")
async def get_doctor_availability(
    doctor_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get doctor availability
    """
    try:
        db = get_database()
        
        query = """
            SELECT available_days, available_time_start, available_time_end, appointment_duration
            FROM doctors
            WHERE id = ?
        """
        
        result = db.execute_single(query, (doctor_id,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Doctor not found")
            
        import json
        available_days = result.get('available_days')
        if isinstance(available_days, str):
            try:
                available_days = json.loads(available_days)
            except Exception:
                pass
                
        return {
            "available_days": available_days or ["monday", "tuesday", "wednesday", "thursday", "friday"],
            "available_time_start": result.get('available_time_start') or "09:00:00",
            "available_time_end": result.get('available_time_end') or "17:00:00",
            "appointment_duration": result.get('appointment_duration') or 30
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting doctor availability: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{doctor_id}")
async def get_doctor(
    doctor_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get doctor by ID
    """
    try:
        db = get_database()
        
        query = """
            SELECT d.*, u.first_name, u.last_name, u.email, u.phone
            FROM doctors d
            INNER JOIN users u ON d.user_id = u.id
            WHERE d.id = ?
        """
        
        result = db.execute_single(query, (doctor_id,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Doctor not found")
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting doctor: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/")
async def create_doctor(
    doctor_data: dict,
    current_user: dict = Depends(get_admin_user)
):
    """
    Create a new doctor profile (Admin only)
    """
    try:
        db = get_database()
        
        # Check if medical license number already exists
        existing = db.execute_single("SELECT id FROM doctors WHERE medical_license_number = ?", (doctor_data['medical_license_number'],))
        if existing:
            raise HTTPException(
                status_code=409,
                detail="Medical license number already exists"
            )
        
        # Add timestamps
        doctor_data['created_at'] = datetime.utcnow().isoformat()
        doctor_data['updated_at'] = datetime.utcnow().isoformat()
        
        # Insert doctor
        doctor_id = db.execute_insert('doctors', doctor_data)
        
        if not doctor_id:
            raise HTTPException(status_code=500, detail="Failed to create doctor")
        
        # Get created doctor
        created_doctor = await get_doctor(str(doctor_id), current_user)
        
        logger.info(f"Doctor created: {doctor_id} by user {current_user.get('id')}")
        return created_doctor
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating doctor: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.put("/{doctor_id}")
async def update_doctor(
    doctor_id: str,
    doctor_update: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    Update doctor profile
    """
    try:
        db = get_database()
        
        # Check if doctor exists
        existing = db.execute_single("SELECT id FROM doctors WHERE id = ?", (doctor_id,))
        if not existing:
            raise HTTPException(status_code=404, detail="Doctor not found")
        
        # Update data
        update_data = doctor_update.copy()
        update_data['updated_at'] = datetime.utcnow().isoformat()
        
        # Update doctor
        success = db.execute_update('doctors', update_data, 'id = ?', (doctor_id,))
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update doctor")
        
        # Get updated doctor
        updated_doctor = await get_doctor(doctor_id, current_user)
        
        logger.info(f"Doctor updated: {doctor_id} by user {current_user.get('id')}")
        return updated_doctor
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating doctor: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.delete("/{doctor_id}")
async def delete_doctor(
    doctor_id: str,
    current_user: dict = Depends(get_admin_user)
):
    """
    Delete doctor profile (Admin only)
    """
    try:
        db = get_database()
        
        # Check if doctor exists
        existing = db.execute_single("SELECT id FROM doctors WHERE id = ?", (doctor_id,))
        if not existing:
            raise HTTPException(status_code=404, detail="Doctor not found")
        
        # Delete doctor
        conn = db.get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM doctors WHERE id = ?", (doctor_id,))
            conn.commit()
        finally:
            conn.close()
        
        logger.info(f"Doctor deleted: {doctor_id} by user {current_user.get('id')}")
        return {"message": "Doctor deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting doctor: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
