"""
Appointment Management API Endpoints
Complete appointment booking, management, and scheduling system
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from datetime import datetime, date
from app.db import get_database
from app.api.v1.dependencies import get_current_user, get_admin_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def list_appointments(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    patient_id: Optional[str] = Query(None),
    doctor_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """
    List appointments with filtering options
    """
    try:
        db = get_database()
        
        # Build SQL query
        query = """
            SELECT a.*, 
                   p.first_name as patient_first_name, p.last_name as patient_last_name,
                   d.first_name as doctor_first_name, d.last_name as doctor_last_name
            FROM appointments a
            LEFT JOIN users p ON a.patient_id = p.id
            LEFT JOIN users d ON a.doctor_id = d.id
            WHERE 1=1
        """
        params = []
        
        # Apply filters
        if patient_id:
            query += " AND a.patient_id = ?"
            params.append(patient_id)
        
        if doctor_id:
            query += " AND a.doctor_id = ?"
            params.append(doctor_id)
        
        if status:
            query += " AND a.status = ?"
            params.append(status)
        
        # Apply pagination and ordering
        query += " ORDER BY a.appointment_date DESC, a.appointment_time DESC LIMIT ? OFFSET ?"
        params.extend([limit, skip])
        
        # Execute query
        result = db.execute_query(query, tuple(params))
        
        # Get total count
        count_query = "SELECT COUNT(*) as total FROM appointments a WHERE 1=1"
        count_params = []
        
        if patient_id:
            count_query += " AND a.patient_id = ?"
            count_params.append(patient_id)
        
        if doctor_id:
            count_query += " AND a.doctor_id = ?"
            count_params.append(doctor_id)
        
        if status:
            count_query += " AND a.status = ?"
            count_params.append(status)
        
        count_result = db.execute_single(count_query, tuple(count_params))
        total = count_result['total'] if count_result else 0
        
        return {
            'data': result,
            'total': total,
            'skip': skip,
            'limit': limit
        }
        
    except Exception as e:
        logger.error(f"Error listing appointments: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{appointment_id}")
async def get_appointment(
    appointment_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get appointment by ID
    """
    try:
        db = get_database()
        
        query = """
            SELECT a.*, 
                   p.first_name as patient_first_name, p.last_name as patient_last_name,
                   d.first_name as doctor_first_name, d.last_name as doctor_last_name
            FROM appointments a
            LEFT JOIN users p ON a.patient_id = p.id
            LEFT JOIN users d ON a.doctor_id = d.id
            WHERE a.id = ?
        """
        
        result = db.execute_single(query, (appointment_id,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Appointment not found")
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting appointment: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/")
async def create_appointment(
    appointment_data: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new appointment
    """
    try:
        db = get_database()
        
        # Add timestamp
        appointment_data['created_at'] = datetime.utcnow().isoformat()
        appointment_data['updated_at'] = datetime.utcnow().isoformat()
        appointment_data['created_by'] = current_user.get('id')
        
        # Insert appointment
        appointment_id = db.execute_insert('appointments', appointment_data)
        
        if not appointment_id:
            raise HTTPException(status_code=500, detail="Failed to create appointment")
        
        # Get created appointment
        created_appointment = await get_appointment(str(appointment_id), current_user)
        
        logger.info(f"Appointment created: {appointment_id} by user {current_user.get('id')}")
        return created_appointment
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating appointment: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.put("/{appointment_id}")
async def update_appointment(
    appointment_id: str,
    appointment_update: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    Update appointment
    """
    try:
        db = get_database()
        
        # Check if appointment exists
        existing = db.execute_single("SELECT id FROM appointments WHERE id = ?", (appointment_id,))
        if not existing:
            raise HTTPException(status_code=404, detail="Appointment not found")
        
        # Update data
        update_data = appointment_update.copy()
        update_data['updated_at'] = datetime.utcnow().isoformat()
        update_data['updated_by'] = current_user.get('id')
        
        # Update appointment
        success = db.execute_update('appointments', update_data, 'id = ?', (appointment_id,))
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update appointment")
        
        # Get updated appointment
        updated_appointment = await get_appointment(appointment_id, current_user)
        
        logger.info(f"Appointment updated: {appointment_id} by user {current_user.get('id')}")
        return updated_appointment
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating appointment: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.delete("/{appointment_id}")
async def delete_appointment(
    appointment_id: str,
    current_user: dict = Depends(get_admin_user)
):
    """
    Delete appointment (Admin only)
    """
    try:
        db = get_database()
        
        # Check if appointment exists
        existing = db.execute_single("SELECT id FROM appointments WHERE id = ?", (appointment_id,))
        if not existing:
            raise HTTPException(status_code=404, detail="Appointment not found")
        
        # Delete appointment
        conn = db.get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM appointments WHERE id = ?", (appointment_id,))
            conn.commit()
        finally:
            conn.close()
        
        logger.info(f"Appointment deleted: {appointment_id} by user {current_user.get('id')}")
        return {"message": "Appointment deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting appointment: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
