"""
Security validation module for Hospital Management System
Comprehensive input validation and security measures
"""

import re
import hashlib
import secrets
from typing import Any, List, Optional, Union
from datetime import datetime, date
from fastapi import HTTPException, status
from pydantic import validator

class SecurityValidator:
    """Comprehensive security validation class"""
    
    # Security patterns
    EMAIL_PATTERN = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    PHONE_PATTERN = re.compile(r'^\+?1?-?\.?\s?\(?(\d{3})\)?[\s.-]?(\d{3})[\s.-]?(\d{4})$')
    MEDICAL_RECORD_PATTERN = re.compile(r'^[A-Z0-9]{3,20}$')
    LICENSE_PATTERN = re.compile(r'^[A-Z0-9]{5,20}$')
    
    # Dangerous patterns to detect
    SQL_INJECTION_PATTERNS = [
        r'(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)',
        r'(\'|\"|;|--|\/\*|\*\/|xp_|sp_)',
        r'(\b(OR|AND)\b.*\b(1=1|1=2|true|false)\b)',
        r'(<script|javascript:|vbscript:|onload=|onerror=)'
    ]
    
    XSS_PATTERNS = [
        r'<script[^>]*>.*?</script>',
        r'javascript:',
        r'vbscript:',
        r'onload\s*=',
        r'onerror\s*=',
        r'onclick\s*=',
        r'<iframe[^>]*>',
        r'<object[^>]*>',
        r'<embed[^>]*>'
    ]
    
    @staticmethod
    def validate_email(email: str) -> str:
        """Validate and sanitize email"""
        if not email or len(email) > 255:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid email format or length"
            )
        
        email = email.strip().lower()
        
        if not SecurityValidator.EMAIL_PATTERN.match(email):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid email format"
            )
        
        return email
    
    @staticmethod
    def validate_phone(phone: str) -> str:
        """Validate and sanitize phone number"""
        if not phone:
            return phone
        
        if not SecurityValidator.PHONE_PATTERN.match(phone):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid phone number format"
            )
        
        has_plus = phone.strip().startswith('+')
        digits = re.sub(r'\D', '', phone)
        return f"+{digits}" if has_plus else digits
    
    @staticmethod
    def validate_medical_record_number(mrn: str) -> str:
        """Validate medical record number"""
        if not mrn or len(mrn) < 3 or len(mrn) > 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Medical record number must be 3-50 characters"
            )
        
        mrn = mrn.strip().upper()
        
        if not SecurityValidator.MEDICAL_RECORD_PATTERN.match(mrn):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Medical record number can only contain letters and numbers"
            )
        
        return mrn
    
    @staticmethod
    def validate_license_number(license_num: str) -> str:
        """Validate professional license number"""
        if not license_num or len(license_num) < 5 or len(license_num) > 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="License number must be 5-50 characters"
            )
        
        license_num = license_num.strip().upper()
        
        if not SecurityValidator.LICENSE_PATTERN.match(license_num):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="License number can only contain letters and numbers"
            )
        
        return license_num
    
    @staticmethod
    def sanitize_text_input(text: str, max_length: int = 1000) -> str:
        """Sanitize text input to prevent XSS and injection"""
        if not text:
            return text
        
        if len(text) > max_length:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Text input exceeds maximum length of {max_length} characters"
            )
        
        # Check for SQL injection patterns
        for pattern in SecurityValidator.SQL_INJECTION_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid characters detected in input"
                )
        
        # Check for XSS patterns
        for pattern in SecurityValidator.XSS_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid characters detected in input"
                )
        
        # Basic sanitization
        text = text.replace('<', '&lt;').replace('>', '&gt;')
        text = text.replace('"', '&quot;').replace("'", '&#x27;')
        text = text.replace('&', '&amp;')
        
        return text.strip()
    
    @staticmethod
    def validate_date_range(date_from: date, date_to: date, max_days: int = 365) -> bool:
        """Validate date range to prevent unreasonable queries"""
        if date_from > date_to:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Start date cannot be after end date"
            )
        
        days_diff = (date_to - date_from).days
        if days_diff > max_days:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Date range cannot exceed {max_days} days"
            )
        
        return True
    
    @staticmethod
    def validate_pagination(skip: int, limit: int, max_limit: int = 1000) -> tuple:
        """Validate pagination parameters"""
        if skip < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Skip parameter must be non-negative"
            )
        
        if limit < 1 or limit > max_limit:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Limit must be between 1 and {max_limit}"
            )
        
        return skip, limit
    
    @staticmethod
    def validate_uuid(uuid_str: str) -> str:
        """Validate UUID format"""
        uuid_pattern = re.compile(
            r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
            re.IGNORECASE
        )
        
        if not uuid_str or not uuid_pattern.match(uuid_str):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid ID format"
            )
        
        return uuid_str
    
    @staticmethod
    def validate_blood_type(blood_type: str) -> str:
        """Validate blood type"""
        valid_types = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
        
        if blood_type and blood_type not in valid_types:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid blood type. Must be one of: " + ", ".join(valid_types)
            )
        
        return blood_type
    
    @staticmethod
    def validate_appointment_time(time_str: str) -> str:
        """Validate appointment time (business hours)"""
        try:
            from datetime import time
            appointment_time = datetime.strptime(time_str, '%H:%M').time()
            
            # Business hours: 8:00 AM to 6:00 PM
            business_start = time(8, 0)
            business_end = time(18, 0)
            
            if not (business_start <= appointment_time <= business_end):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Appointment time must be between 8:00 AM and 6:00 PM"
                )
            
            return time_str
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid time format. Use HH:MM format"
            )
    
    @staticmethod
    def generate_secure_token(length: int = 32) -> str:
        """Generate cryptographically secure token"""
        return secrets.token_urlsafe(length)
    
    @staticmethod
    def hash_sensitive_data(data: str) -> str:
        """Hash sensitive data for storage"""
        return hashlib.sha256(data.encode()).hexdigest()
    
    @staticmethod
    def validate_file_upload(filename: str, content_type: str, file_size: int) -> bool:
        """Validate file upload security"""
        # Allowed file types
        allowed_types = [
            'image/jpeg', 'image/png', 'image/gif',
            'application/pdf', 'text/plain',
            'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
        
        # Check file type
        if content_type not in allowed_types:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File type not allowed"
            )
        
        # Check file size (max 10MB)
        max_size = 10 * 1024 * 1024  # 10MB
        if file_size > max_size:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File size exceeds maximum limit of 10MB"
            )
        
        # Check filename for suspicious patterns
        suspicious_patterns = [
            r'\.php$', r'\.jsp$', r'\.asp$', r'\.exe$',
            r'\.bat$', r'\.cmd$', r'\.scr$'
        ]
        
        for pattern in suspicious_patterns:
            if re.search(pattern, filename, re.IGNORECASE):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="File type not allowed"
                )
        
        return True
    
    @staticmethod
    def rate_limit_check(user_id: str, action: str, max_requests: int = 100, window_minutes: int = 60) -> bool:
        """
        Rate limiting check (simplified - would use Redis in production)
        This is a placeholder implementation
        """
        # In production, this would use Redis or similar to track requests
        # For now, we'll implement basic in-memory tracking
        return True  # Placeholder
    
    @staticmethod
    def audit_log(user_id: str, action: str, resource: str, details: dict = None):
        """
        Create audit log entry
        In production, this would write to a secure audit log
        """
        audit_entry = {
            'timestamp': datetime.utcnow().isoformat(),
            'user_id': user_id,
            'action': action,
            'resource': resource,
            'details': details or {},
            'ip_address': None,  # Would be extracted from request
            'user_agent': None   # Would be extracted from request
        }
        
        # Log to audit system
        import logging
        logger = logging.getLogger('security_audit')
        logger.info(f"AUDIT: {audit_entry}")
        
        return audit_entry

class SecurityHeaders:
    """Security headers for HTTP responses"""
    
    @staticmethod
    def get_security_headers() -> dict:
        """Get standard security headers"""
        return {
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
        }

def validate_patient_input(data: dict) -> dict:
    """Validate patient input data"""
    validated_data = {}
    
    if 'email' in data:
        validated_data['email'] = SecurityValidator.validate_email(data['email'])
    
    if 'phone' in data:
        validated_data['phone'] = SecurityValidator.validate_phone(data['phone'])
    
    if 'medical_record_number' in data:
        validated_data['medical_record_number'] = SecurityValidator.validate_medical_record_number(data['medical_record_number'])
    
    if 'blood_type' in data:
        validated_data['blood_type'] = SecurityValidator.validate_blood_type(data['blood_type'])
    
    # Sanitize text fields
    text_fields = [
        'emergency_contact_name', 'emergency_contact_relation',
        'insurance_provider', 'insurance_policy_number',
        'preferred_language', 'address', 'city', 'state', 'postal_code', 'country'
    ]
    
    for field in text_fields:
        if field in data:
            validated_data[field] = SecurityValidator.sanitize_text_input(data[field])
    
    # Handle array fields
    array_fields = ['allergies', 'chronic_conditions']
    for field in array_fields:
        if field in data and isinstance(data[field], list):
            validated_data[field] = [
                SecurityValidator.sanitize_text_input(str(item), 100) 
                for item in data[field]
            ]
    
    return validated_data

def validate_appointment_input(data: dict) -> dict:
    """Validate appointment input data"""
    validated_data = {}
    
    if 'doctor_id' in data:
        validated_data['doctor_id'] = SecurityValidator.validate_uuid(data['doctor_id'])
    
    if 'patient_id' in data:
        validated_data['patient_id'] = SecurityValidator.validate_uuid(data['patient_id'])
    
    if 'appointment_time' in data:
        validated_data['appointment_time'] = SecurityValidator.validate_appointment_time(data['appointment_time'])
    
    # Sanitize text fields
    text_fields = ['reason_for_visit', 'notes', 'doctor_notes', 'prescription', 'cancellation_reason']
    
    for field in text_fields:
        if field in data:
            max_length = 2000 if field == 'prescription' else 1000
            validated_data[field] = SecurityValidator.sanitize_text_input(data[field], max_length)
    
    # Handle array fields
    if 'symptoms' in data and isinstance(data['symptoms'], list):
        validated_data['symptoms'] = [
            SecurityValidator.sanitize_text_input(str(symptom), 100) 
            for symptom in data['symptoms']
        ]
    
    return validated_data
