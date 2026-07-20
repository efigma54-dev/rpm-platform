"""
User Database Operations
Reusable helpers for creating, reading, and updating user records in the SQLite users table.
"""

import logging
from datetime import datetime
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)


def create_user_profile(db, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Insert a new user profile into the users table.
    Returns the created user dict on success, None on failure.
    Silently ignores duplicate emails (returns None so caller can handle).
    """
    try:
        # Check for existing user with same email or UID
        existing = get_user_by_email(db, data.get("email", ""))
        if existing:
            logger.warning(f"User with email {data.get('email')} already exists")
            return None

        existing_uid = get_user_by_uid(db, data.get("id", ""))
        if existing_uid:
            logger.warning(f"User with UID {data.get('id')} already exists")
            return None

        now = datetime.utcnow().isoformat()
        insert_data = {
            "id": data.get("id"),                          # Firebase UID
            "first_name": data.get("first_name", ""),
            "last_name": data.get("last_name", ""),
            "email": data.get("email", ""),
            "phone": data.get("phone"),
            "date_of_birth": data.get("date_of_birth"),
            "gender": data.get("gender", "other"),
            "role": data.get("role", "patient"),
            "profile_image_url": data.get("profile_image_url"),
            "status": "active",
            "email_verified": 1 if data.get("email_verified", False) else 0,
            "last_login": now,
            "created_at": now,
            "updated_at": now,
        }

        result_id = db.execute_insert("users", insert_data)
        if result_id:
            logger.info(f"✅ User profile created: {data.get('email')} (uid={data.get('id')})")
            return {**insert_data, "id": data.get("id")}
        else:
            logger.error(f"❌ User profile insert returned no ID for {data.get('email')}")
            return None

    except Exception as e:
        logger.error(f"❌ create_user_profile failed: {str(e)}")
        return None


def get_user_by_uid(db, uid: str) -> Optional[Dict[str, Any]]:
    """Fetch a user row by Firebase UID (primary key)."""
    try:
        if not uid:
            return None
        return db.execute_single("SELECT * FROM users WHERE id = ?", (uid,))
    except Exception as e:
        logger.error(f"❌ get_user_by_uid failed: {str(e)}")
        return None


def get_user_by_email(db, email: str) -> Optional[Dict[str, Any]]:
    """Fetch a user row by email address."""
    try:
        if not email:
            return None
        return db.execute_single("SELECT * FROM users WHERE email = ?", (email,))
    except Exception as e:
        logger.error(f"❌ get_user_by_email failed: {str(e)}")
        return None


def update_last_login(db, uid: str) -> bool:
    """Update the last_login timestamp for a user."""
    try:
        return db.execute_update(
            "users",
            {"last_login": datetime.utcnow().isoformat(), "updated_at": datetime.utcnow().isoformat()},
            "id = ?",
            (uid,),
        )
    except Exception as e:
        logger.error(f"❌ update_last_login failed: {str(e)}")
        return False


def update_email_verified(db, uid: str, verified: bool = True) -> bool:
    """Mark a user's email as verified."""
    try:
        return db.execute_update(
            "users",
            {"email_verified": 1 if verified else 0, "updated_at": datetime.utcnow().isoformat()},
            "id = ?",
            (uid,),
        )
    except Exception as e:
        logger.error(f"❌ update_email_verified failed: {str(e)}")
        return False
