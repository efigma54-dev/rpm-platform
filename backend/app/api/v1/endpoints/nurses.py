"""
Nurse Management API Endpoints
Complete nurse management, assignment, and scheduling system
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
async def list_nurses(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """
    List nurses with filtering options
    """
    try:
        db = get_database()
        
        # Build SQL query
        query = """
            SELECT n.*, u.first_name, u.last_name, u.email, u.phone
            FROM nurses n
            INNER JOIN users u ON n.user_id = u.id
            WHERE 1=1
        """
        params = []
        
        # Apply filters
        if search:
            query += " AND (n.nursing_license_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR n.department LIKE ?)"
            search_param = f"%{search}%"
            params.extend([search_param, search_param, search_param, search_param])
        
        if department:
            query += " AND n.department = ?"
            params.append(department)
        
        # Apply pagination and ordering
        query += " ORDER BY n.created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, skip])
        
        # Execute query
        result = db.execute_query(query, tuple(params))
        
        # Get total count
        count_query = "SELECT COUNT(*) as total FROM nurses n INNER JOIN users u ON n.user_id = u.id WHERE 1=1"
        count_params = []
        
        if search:
            count_query += " AND (n.nursing_license_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR n.department LIKE ?)"
            search_param = f"%{search}%"
            count_params.extend([search_param, search_param, search_param, search_param])
        
        if department:
            count_query += " AND n.department = ?"
            count_params.append(department)
        
        count_result = db.execute_single(count_query, tuple(count_params))
        total = count_result['total'] if count_result else 0
        
        return {
            'data': result,
            'total': total,
            'skip': skip,
            'limit': limit
        }
        
    except Exception as e:
        logger.error(f"Error listing nurses: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{nurse_id}")
async def get_nurse(
    nurse_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get nurse by ID
    """
    try:
        db = get_database()
        
        query = """
            SELECT n.*, u.first_name, u.last_name, u.email, u.phone
            FROM nurses n
            INNER JOIN users u ON n.user_id = u.id
            WHERE n.id = ?
        """
        
        result = db.execute_single(query, (nurse_id,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Nurse not found")
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting nurse: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/")
async def create_nurse(
    nurse_data: dict,
    current_user: dict = Depends(get_admin_user)
):
    """
    Create a new nurse profile (Admin only)
    """
    try:
        db = get_database()
        
        # Check if nursing license number already exists
        existing = db.execute_single("SELECT id FROM nurses WHERE nursing_license_number = ?", (nurse_data['nursing_license_number'],))
        if existing:
            raise HTTPException(
                status_code=409,
                detail="Nursing license number already exists"
            )
        
        # Add timestamps
        nurse_data['created_at'] = datetime.utcnow().isoformat()
        nurse_data['updated_at'] = datetime.utcnow().isoformat()
        
        # Insert nurse
        nurse_id = db.execute_insert('nurses', nurse_data)
        
        if not nurse_id:
            raise HTTPException(status_code=500, detail="Failed to create nurse")
        
        # Get created nurse
        created_nurse = await get_nurse(str(nurse_id), current_user)
        
        logger.info(f"Nurse created: {nurse_id} by user {current_user.get('id')}")
        return created_nurse
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating nurse: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.put("/{nurse_id}")
async def update_nurse(
    nurse_id: str,
    nurse_update: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    Update nurse profile
    """
    try:
        db = get_database()
        
        # Check if nurse exists
        existing = db.execute_single("SELECT id FROM nurses WHERE id = ?", (nurse_id,))
        if not existing:
            raise HTTPException(status_code=404, detail="Nurse not found")
        
        # Update data
        update_data = nurse_update.copy()
        update_data['updated_at'] = datetime.utcnow().isoformat()
        
        # Update nurse
        success = db.execute_update('nurses', update_data, 'id = ?', (nurse_id,))
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update nurse")
        
        # Get updated nurse
        updated_nurse = await get_nurse(nurse_id, current_user)
        
        logger.info(f"Nurse updated: {nurse_id} by user {current_user.get('id')}")
        return updated_nurse
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating nurse: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.delete("/{nurse_id}")
async def delete_nurse(
    nurse_id: str,
    current_user: dict = Depends(get_admin_user)
):
    """
    Delete nurse profile (Admin only)
    """
    try:
        db = get_database()
        
        # Check if nurse exists
        existing = db.execute_single("SELECT id FROM nurses WHERE id = ?", (nurse_id,))
        if not existing:
            raise HTTPException(status_code=404, detail="Nurse not found")
        
        # Delete nurse
        conn = db.get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM nurses WHERE id = ?", (nurse_id,))
            conn.commit()
        finally:
            conn.close()
        
        logger.info(f"Nurse deleted: {nurse_id} by user {current_user.get('id')}")
        return {"message": "Nurse deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting nurse: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
