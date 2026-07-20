"""
Patient Management API Endpoints
Complete patient registration, management, and profile system
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from datetime import datetime, date
from app.db import get_database
from app.schemas.patient import (
    PatientCreate, 
    PatientUpdate, 
    PatientResponse,
    PatientListResponse
)
from app.api.v1.dependencies import get_current_user, get_patient_user, get_admin_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def list_patients(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    blood_type: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """
    List patients with filtering options
    """
    try:
        db = get_database()
        
        # Build SQL query
        query = """
            SELECT p.*, u.first_name, u.last_name, u.email, u.phone, u.date_of_birth, u.gender
            FROM patients p
            INNER JOIN users u ON p.user_id = u.id
            WHERE 1=1
        """
        params = []
        
        # Apply filters
        if search:
            query += " AND (p.medical_record_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ?)"
            search_param = f"%{search}%"
            params.extend([search_param, search_param, search_param])
        
        if blood_type:
            query += " AND p.blood_type = ?"
            params.append(blood_type)
        
        if city:
            query += " AND p.city = ?"
            params.append(city)
        
        # Apply pagination and ordering
        query += " ORDER BY p.created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, skip])
        
        # Execute query
        result = db.execute_query(query, tuple(params))
        
        # Get total count
        count_query = "SELECT COUNT(*) as total FROM patients p INNER JOIN users u ON p.user_id = u.id WHERE 1=1"
        count_params = []
        
        if search:
            count_query += " AND (p.medical_record_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ?)"
            search_param = f"%{search}%"
            count_params.extend([search_param, search_param, search_param])
        
        if blood_type:
            count_query += " AND p.blood_type = ?"
            count_params.append(blood_type)
        
        if city:
            count_query += " AND p.city = ?"
            count_params.append(city)
        
        count_result = db.execute_single(count_query, tuple(count_params))
        total = count_result['total'] if count_result else 0
        
        # Convert to response format
        patients = []
        for row in result:
            patient_data = {
                'id': row['id'],
                'user_id': row['user_id'],
                'medical_record_number': row['medical_record_number'],
                'blood_type': row['blood_type'],
                'allergies': row['allergies'],
                'chronic_conditions': row['chronic_conditions'],
                'emergency_contact_name': row['emergency_contact_name'],
                'emergency_contact_phone': row['emergency_contact_phone'],
                'emergency_contact_relation': row['emergency_contact_relation'],
                'insurance_provider': row['insurance_provider'],
                'insurance_policy_number': row['insurance_policy_number'],
                'preferred_language': row['preferred_language'],
                'address': row['address'],
                'city': row['city'],
                'state': row['state'],
                'postal_code': row['postal_code'],
                'country': row['country'],
                'created_at': row['created_at'],
                'updated_at': row['updated_at'],
                'first_name': row['first_name'],
                'last_name': row['last_name'],
                'email': row['email'],
                'phone': row['phone'],
                'date_of_birth': row['date_of_birth'],
                'gender': row['gender']
            }
            patients.append(patient_data)
        
        return {
            'data': patients,
            'total': total,
            'skip': skip,
            'limit': limit
        }
        
    except Exception as e:
        logger.error(f"Error listing patients: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/profile/me")
async def get_patient_profile(
    current_user: dict = Depends(get_current_user)
):
    """
    Get current patient's profile
    """
    try:
        db = get_database()
        user_id = current_user.get('user_id') or current_user.get('id')
        
        query = """
            SELECT p.*, u.first_name, u.last_name, u.email, u.phone, u.date_of_birth, u.gender
            FROM patients p
            INNER JOIN users u ON p.user_id = u.id
            WHERE p.user_id = ?
        """
        
        result = db.execute_single(query, (user_id,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Patient profile not found")
            
        patient_data = {
            'id': result['id'],
            'user_id': result['user_id'],
            'medical_record_number': result['medical_record_number'],
            'blood_type': result['blood_type'],
            'allergies': result['allergies'],
            'chronic_conditions': result['chronic_conditions'],
            'emergency_contact_name': result['emergency_contact_name'],
            'emergency_contact_phone': result['emergency_contact_phone'],
            'emergency_contact_relation': result['emergency_contact_relation'],
            'insurance_provider': result['insurance_provider'],
            'insurance_policy_number': result['insurance_policy_number'],
            'preferred_language': result['preferred_language'],
            'address': result['address'],
            'city': result['city'],
            'state': result['state'],
            'postal_code': result['postal_code'],
            'country': result['country'],
            'created_at': result['created_at'],
            'updated_at': result['updated_at'],
            'first_name': result['first_name'],
            'last_name': result['last_name'],
            'email': result['email'],
            'phone': result['phone'],
            'date_of_birth': result['date_of_birth'],
            'gender': result['gender'],
            'user_name': f"{result['first_name']} {result['last_name']}"
        }
        
        return patient_data
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting patient profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{patient_id}")
async def get_patient(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get patient by ID
    """
    try:
        db = get_database()
        
        query = """
            SELECT p.*, u.first_name, u.last_name, u.email, u.phone, u.date_of_birth, u.gender
            FROM patients p
            INNER JOIN users u ON p.user_id = u.id
            WHERE p.id = ?
        """
        
        result = db.execute_single(query, (patient_id,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        patient_data = {
            'id': result['id'],
            'user_id': result['user_id'],
            'medical_record_number': result['medical_record_number'],
            'blood_type': result['blood_type'],
            'allergies': result['allergies'],
            'chronic_conditions': result['chronic_conditions'],
            'emergency_contact_name': result['emergency_contact_name'],
            'emergency_contact_phone': result['emergency_contact_phone'],
            'emergency_contact_relation': result['emergency_contact_relation'],
            'insurance_provider': result['insurance_provider'],
            'insurance_policy_number': result['insurance_policy_number'],
            'preferred_language': result['preferred_language'],
            'address': result['address'],
            'city': result['city'],
            'state': result['state'],
            'postal_code': result['postal_code'],
            'country': result['country'],
            'created_at': result['created_at'],
            'updated_at': result['updated_at'],
            'first_name': result['first_name'],
            'last_name': result['last_name'],
            'email': result['email'],
            'phone': result['phone'],
            'date_of_birth': result['date_of_birth'],
            'gender': result['gender']
        }
        
        return patient_data
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting patient: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/")
async def create_patient(
    patient: PatientCreate,
    current_user: dict = Depends(get_admin_user)
):
    """
    Create a new patient profile (Admin only)
    """
    try:
        db = get_database()
        
        # Check if medical record number already exists
        existing = db.execute_single("SELECT id FROM patients WHERE medical_record_number = ?", (patient.medical_record_number,))
        if existing:
            raise HTTPException(
                status_code=409,
                detail="Medical record number already exists"
            )
        
        # Create patient
        patient_data = patient.dict()
        patient_data['created_at'] = datetime.utcnow().isoformat()
        patient_data['updated_at'] = datetime.utcnow().isoformat()
        
        # Insert patient
        patient_id = db.execute_insert('patients', patient_data)
        
        if not patient_id:
            raise HTTPException(status_code=500, detail="Failed to create patient")
        
        # Get created patient
        created_patient = await get_patient(patient_data['id'], current_user)
        
        logger.info(f"Patient created: {patient_data['id']} by user {current_user.get('id')}")
        return created_patient
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating patient: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.put("/{patient_id}")
async def update_patient(
    patient_id: str,
    patient_update: PatientUpdate,
    current_user: dict = Depends(get_current_user)
):
    """
    Update patient profile
    """
    try:
        db = get_database()
        
        # Check if patient exists
        existing = db.execute("SELECT id FROM patients WHERE id = ?", [patient_id]).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Build update query
        update_data = patient_update.dict(exclude_unset=True)
        update_data['updated_at'] = datetime.utcnow().isoformat()
        
        if not update_data:
            raise HTTPException(status_code=400, detail="No data provided for update")
        
        # Create dynamic update query
        set_clauses = []
        params = []
        
        for field, value in update_data.items():
            if field != 'id':  # Don't update the ID
                set_clauses.append(f"{field} = ?")
                params.append(value)
        
        params.append(patient_id)  # Add WHERE parameter
        
        query = f"UPDATE patients SET {', '.join(set_clauses)} WHERE id = ?"
        
        db.execute(query, params)
        db.commit()
        
        # Get updated patient
        updated_patient = await get_patient(patient_id, current_user)
        
        logger.info(f"Patient updated: {patient_id} by user {current_user.get('id')}")
        return updated_patient
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating patient: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.delete("/{patient_id}")
async def delete_patient(
    patient_id: str,
    current_user: dict = Depends(get_admin_user)
):
    """
    Delete patient profile (Admin only)
    """
    try:
        db = get_database()
        
        # Check if patient exists
        existing = db.execute("SELECT id FROM patients WHERE id = ?", [patient_id]).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Delete patient
        db.execute("DELETE FROM patients WHERE id = ?", [patient_id])
        db.commit()
        
        logger.info(f"Patient deleted: {patient_id} by user {current_user.get('id')}")
        return {"message": "Patient deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting patient: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
