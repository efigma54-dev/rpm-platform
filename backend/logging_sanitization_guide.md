# 🔒 Logging Sanitization Guide for Healthcare Applications

## **🚨 Critical: Never Log Protected Health Information (PHI)**

### **What NOT to Log**

#### **Patient Data (PHI)**
```python
# ❌ NEVER DO THIS
logger.info(f"Patient {patient.name} with diagnosis {patient.diagnosis} logged in")
logger.debug(f"Vitals: HR={vital.heart_rate}, BP={vital.systolic_bp}/{vital.diastolic_bp}")
logger.error(f"Alert for patient {patient.email}: {alert.message}")

# ❌ NEVER LOG THESE FIELDS
- patient.full_name
- patient.email
- patient.phone
- patient.diagnosis
- patient.medical_history
- vital.measurements (exact values)
- alert.detailed_messages
- doctor.notes
- treatment_plans
```

#### **Authentication Tokens**
```python
# ❌ NEVER DO THIS
logger.info(f"User logged in with token: {jwt_token}")
logger.debug(f"Firebase token: {firebase_token}")
logger.error(f"Auth failed for user: {user.email} with token: {token}")
```

#### **System Secrets**
```python
# ❌ NEVER DO THIS
logger.info(f"Database URL: {database_url}")
logger.debug(f"API Key: {api_key}")
logger.error(f"Service key: {service_key}")
```

---

### **✅ What to Log Instead**

#### **User Actions (Sanitized)**
```python
# ✅ CORRECT: Use user IDs and action types
logger.info(f"User {user_id} performed {action_type} on {resource_type}")
logger.debug(f"Authentication attempt for user_id: {user_id}")
logger.info(f"Role assignment: user_id={user_id}, role={role}")

# ✅ CORRECT: Use generic medical terms
logger.info(f"Vital reading recorded for patient_id: {patient_id}")
logger.debug(f"Alert triggered: severity={severity}, type={alert_type}")
logger.info(f"Appointment scheduled: patient_id={patient_id}, doctor_id={doctor_id}")
```

#### **System Events**
```python
# ✅ CORRECT: Log system health and performance
logger.info(f"Database connection: {'healthy' if is_connected else 'unhealthy'}")
logger.debug(f"API response time: {response_time}ms for endpoint: {endpoint}")
logger.info(f"Rate limit triggered: ip={sanitized_ip}, endpoint={endpoint}")

# ✅ CORRECT: Security events (sanitized)
logger.warning(f"Failed login attempt for user_id: {user_id} from ip: {sanitized_ip}")
logger.error(f"Unauthorized access attempt: user_id={user_id}, resource={resource}")
```

---

## **🛠️ Implementation Examples**

### **Sanitization Functions**
```python
import hashlib
import re
from typing import Optional

class LogSanitizer:
    """Sanitize logging data for healthcare compliance"""
    
    @staticmethod
    def sanitize_email(email: str) -> str:
        """Sanitize email address"""
        if '@' in email:
            local, domain = email.split('@', 1)
            return f"{local[:2]}***@{domain}"
        return "***@***.***"
    
    @staticmethod
    def sanitize_phone(phone: str) -> str:
        """Sanitize phone number"""
        if len(phone) >= 4:
            return f"***-***-{phone[-4:]}"
        return "***-***-****"
    
    @staticmethod
    def sanitize_name(name: str) -> str:
        """Sanitize person name"""
        if len(name) >= 2:
            return f"{name[0]}***"
        return "***"
    
    @staticmethod
    def sanitize_ip(ip: str) -> str:
        """Sanitize IP address"""
        if '.' in ip:
            parts = ip.split('.')
            return f"{parts[0]}.{parts[1]}.***.***"
        return "***.***.***.***"
    
    @staticmethod
    def sanitize_vitals(vital_data: dict) -> dict:
        """Sanitize vital signs data"""
        return {
            'patient_id': vital_data.get('patient_id'),
            'has_abnormal_heart_rate': vital_data.get('heart_rate', 0) > 100 or vital_data.get('heart_rate', 0) < 60,
            'has_abnormal_bp': vital_data.get('systolic_bp', 0) > 140 or vital_data.get('systolic_bp', 0) < 90,
            'timestamp': vital_data.get('timestamp')
        }
    
    @staticmethod
    def create_user_hash(user_id: str) -> str:
        """Create consistent hash for user identification"""
        return hashlib.sha256(user_id.encode()).hexdigest()[:8]

# Usage example
sanitizer = LogSanitizer()

def log_patient_action(patient_id: str, action: str, user_id: str):
    """Log patient action with sanitization"""
    user_hash = sanitizer.create_user_hash(user_id)
    logger.info(f"Patient action: patient_id={patient_id}, action={action}, user_hash={user_hash}")
```

### **Custom Logger Configuration**
```python
import logging
from logging import Filter

class SanitizationFilter(Filter):
    """Filter to automatically sanitize log records"""
    
    def __init__(self):
        super().__init__()
        self.sanitizer = LogSanitizer()
        
        # Patterns to detect and sanitize
        self.phi_patterns = [
            r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',  # Email
            r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b',  # Phone
            r'\b(?:patient|doctor|nurse)\s+[A-Z][a-z]+\b',  # Names with titles
            r'\b(?:diagnosis|treatment|medication)\s*:\s*[^,\n]+',  # Medical info
        ]
    
    def filter(self, record):
        """Filter and sanitize log record"""
        if hasattr(record, 'msg'):
            # Sanitize the message
            sanitized_msg = self.sanitize_message(record.msg)
            record.msg = sanitized_msg
        
        return record
    
    def sanitize_message(self, message: str) -> str:
        """Sanitize a log message"""
        sanitized = message
        
        # Apply PHI patterns
        for pattern in self.phi_patterns:
            if re.search(pattern, sanitized):
                sanitized = re.sub(pattern, '***', sanitized)
        
        return sanitized

# Configure logger with sanitization
def setup_secure_logger():
    """Setup logging with PHI sanitization"""
    
    # Create logger
    logger = logging.getLogger(__name__)
    logger.setLevel(logging.INFO)
    
    # Add sanitization filter
    sanitizer_filter = SanitizationFilter()
    
    # Create handler
    handler = logging.StreamHandler()
    handler.setLevel(logging.INFO)
    handler.addFilter(sanitizer_filter)
    
    # Create formatter
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    handler.setFormatter(formatter)
    
    logger.addHandler(handler)
    return logger
```

### **Structured Logging Example**
```python
import structlog

# Configure structlog with sanitization
def setup_structured_logging():
    """Setup structured logging with healthcare compliance"""
    
    structlog.configure(
        processors=[
            structlog.stdlib.filter_by_level,
            structlog.stdlib.add_logger_name,
            structlog.stdlib.add_log_level,
            structlog.stdlib.PositionalArgumentsFormatter(),
            structlog.processors.TimeStamper(fmt="iso"),
            structlog.processors.StackInfoRenderer(),
            structlog.processors.format_exc_info,
            structlog.processors.UnicodeDecoder(),
            structlog.processors.LogSanitizer(),  # Custom processor
            structlog.processors.JSONRenderer()
        ],
        context_class=dict,
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )

# Usage
logger = structlog.get_logger()

def log_patient_event(patient_id: str, event_type: str, details: dict):
    """Log patient event with structured, sanitized data"""
    logger.info(
        "patient_event",
        patient_id=patient_id,
        event_type=event_type,
        has_abnormal_vitals=details.get('has_abnormal_vitals', False),
        alert_severity=details.get('alert_severity'),
        timestamp=details.get('timestamp'),
        user_role=details.get('user_role')
    )
```

---

## **🔍 Logging Configuration Examples**

### **Development Logging (More Verbose)**
```python
# config/development_logging.py
LOGGING_CONFIG = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'sanitized': {
            'format': '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'level': 'DEBUG',
            'formatter': 'sanitized',
            'filters': ['sanitization_filter'],
        },
    },
    'filters': {
        'sanitization_filter': {
            '()': 'app.logging_sanitization.SanitizationFilter',
        },
    },
    'loggers': {
        'app': {
            'handlers': ['console'],
            'level': 'DEBUG',
            'propagate': False,
        },
    }
}
```

### **Production Logging (Structured)**
```python
# config/production_logging.py
LOGGING_CONFIG = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'json': {
            'format': '%(asctime)s %(name)s %(levelname)s %(message)s',
            'class': 'pythonjsonlogger.jsonlogger.JsonFormatter',
        },
    },
    'handlers': {
        'file': {
            'class': 'logging.handlers.RotatingFileHandler',
            'filename': '/var/log/rpm-platform/app.log',
            'maxBytes': 10485760,  # 10MB
            'backupCount': 5,
            'formatter': 'json',
            'filters': ['sanitization_filter'],
        },
    },
    'filters': {
        'sanitization_filter': {
            '()': 'app.logging_sanitization.SanitizationFilter',
        },
    },
    'loggers': {
        'app': {
            'handlers': ['file'],
            'level': 'INFO',
            'propagate': False,
        },
    }
}
```

---

## **📋 Logging Compliance Checklist**

### **✅ Safe Logging Practices**
- [ ] No PHI in log messages
- [ ] No authentication tokens in logs
- [ ] No system secrets in logs
- [ ] Use user IDs instead of emails/names
- [ ] Sanitize all user-identifiable information
- [ ] Use structured logging for compliance
- [ ] Implement log rotation and retention
- [ ] Regular audit of log content

### **⚠️ Critical Compliance Requirements**
- [ ] Log retention policy (HIPAA: 6 years minimum)
- [ ] Log access controls and audit trails
- [ ] Log encryption at rest
- [ ] Regular log security reviews
- [ ] Incident response for log breaches

---

## **🚨 Production Deployment Notes**

### **Before Production:**
1. Test logging sanitization thoroughly
2. Review all log messages for PHI exposure
3. Implement log rotation and retention
4. Set up log monitoring and alerting
5. Test log backup and recovery procedures

### **Ongoing Maintenance:**
1. Regular audits of log content
2. Update sanitization patterns as needed
3. Monitor log storage and retention
4. Review access logs for compliance
5. Update logging policies with regulations

---

**Logging Sanitization Guide Created**: May 11, 2026  
**Status**: ✅ **Healthcare-Compliant Logging Guidelines**  
**Next Phase**: 🚀 **Implementation & Testing**
