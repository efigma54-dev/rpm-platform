"""
Error Tracking and Alerting Service
Provides comprehensive error logging, tracking, and alerting functionality
"""

import logging
import traceback
import json
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from enum import Enum
import asyncio
from dataclasses import dataclass, asdict
import hashlib

class ErrorSeverity(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ErrorCategory(Enum):
    AUTHENTICATION = "authentication"
    AUTHORIZATION = "authorization"
    DATABASE = "database"
    VALIDATION = "validation"
    EXTERNAL_API = "external_api"
    SYSTEM = "system"
    NETWORK = "network"
    BUSINESS_LOGIC = "business_logic"

@dataclass
class ErrorEvent:
    timestamp: datetime
    severity: ErrorSeverity
    category: ErrorCategory
    message: str
    stack_trace: Optional[str]
    user_id: Optional[str]
    request_id: Optional[str]
    endpoint: Optional[str]
    method: Optional[str]
    ip_address: Optional[str]
    user_agent: Optional[str]
    additional_data: Optional[Dict[str, Any]]
    
    def to_dict(self) -> Dict[str, Any]:
        data = asdict(self)
        data['timestamp'] = self.timestamp.isoformat()
        data['severity'] = self.severity.value
        data['category'] = self.category.value
        return data
    
    def generate_hash(self) -> str:
        """Generate a unique hash for error grouping"""
        content = f"{self.category.value}:{self.message}:{self.endpoint}"
        return hashlib.md5(content.encode()).hexdigest()[:16]

class ErrorTracker:
    def __init__(self):
        self.errors: List[ErrorEvent] = []
        self.error_groups: Dict[str, List[ErrorEvent]] = {}
        self.alert_thresholds = {
            ErrorSeverity.LOW: 50,      # 50 errors per hour
            ErrorSeverity.MEDIUM: 20,   # 20 errors per hour
            ErrorSeverity.HIGH: 10,     # 10 errors per hour
            ErrorSeverity.CRITICAL: 1    # 1 error per hour
        }
        self.logger = logging.getLogger(__name__)
        
    def track_error(
        self,
        severity: ErrorSeverity,
        category: ErrorCategory,
        message: str,
        exception: Optional[Exception] = None,
        user_id: Optional[str] = None,
        request_id: Optional[str] = None,
        endpoint: Optional[str] = None,
        method: Optional[str] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        additional_data: Optional[Dict[str, Any]] = None
    ) -> str:
        """Track an error event"""
        
        stack_trace = None
        if exception:
            stack_trace = traceback.format_exc()
        
        error_event = ErrorEvent(
            timestamp=datetime.utcnow(),
            severity=severity,
            category=category,
            message=message,
            stack_trace=stack_trace,
            user_id=user_id,
            request_id=request_id,
            endpoint=endpoint,
            method=method,
            ip_address=ip_address,
            user_agent=user_agent,
            additional_data=additional_data
        )
        
        # Add to error list
        self.errors.append(error_event)
        
        # Group errors
        error_hash = error_event.generate_hash()
        if error_hash not in self.error_groups:
            self.error_groups[error_hash] = []
        self.error_groups[error_hash].append(error_event)
        
        # Log the error
        log_level = {
            ErrorSeverity.LOW: logging.INFO,
            ErrorSeverity.MEDIUM: logging.WARNING,
            ErrorSeverity.HIGH: logging.ERROR,
            ErrorSeverity.CRITICAL: logging.CRITICAL
        }.get(severity, logging.ERROR)
        
        self.logger.log(
            log_level,
            f"[{severity.value.upper()}] {category.value}: {message}",
            extra={
                "error_data": error_event.to_dict()
            }
        )
        
        # Check if alert should be triggered
        self._check_alert_conditions(error_event)
        
        return error_hash
    
    def _check_alert_conditions(self, error_event: ErrorEvent):
        """Check if alert conditions are met"""
        error_hash = error_event.generate_hash()
        group_errors = self.error_groups[error_hash]
        
        # Check time window (last hour)
        one_hour_ago = datetime.utcnow() - timedelta(hours=1)
        recent_errors = [e for e in group_errors if e.timestamp >= one_hour_ago]
        
        threshold = self.alert_thresholds.get(error_event.severity, 10)
        
        if len(recent_errors) >= threshold:
            self._trigger_alert(error_event, len(recent_errors))
    
    def _trigger_alert(self, error_event: ErrorEvent, count: int):
        """Trigger an alert for high error rates"""
        alert_data = {
            "alert_type": "high_error_rate",
            "severity": error_event.severity.value,
            "category": error_event.category.value,
            "message": error_event.message,
            "endpoint": error_event.endpoint,
            "count": count,
            "time_window": "1 hour",
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Log alert
        self.logger.critical(
            f"🚨 ALERT: High error rate detected - {error_event.severity.value.upper()} "
            f"{error_event.category.value} errors: {count} in last hour"
        )
        
        # In production, this would send notifications via email, Slack, etc.
        # For now, we'll just log it
        print(f"🚨 ALERT TRIGGERED: {json.dumps(alert_data, indent=2)}")
    
    def get_error_statistics(self, hours: int = 24) -> Dict[str, Any]:
        """Get error statistics for the specified time period"""
        cutoff_time = datetime.utcnow() - timedelta(hours=hours)
        recent_errors = [e for e in self.errors if e.timestamp >= cutoff_time]
        
        # Count by severity
        severity_counts = {}
        for severity in ErrorSeverity:
            count = len([e for e in recent_errors if e.severity == severity])
            severity_counts[severity.value] = count
        
        # Count by category
        category_counts = {}
        for category in ErrorCategory:
            count = len([e for e in recent_errors if e.category == category])
            category_counts[category.value] = count
        
        # Top error groups
        group_counts = []
        for error_hash, group_errors in self.error_groups.items():
            recent_group_errors = [e for e in group_errors if e.timestamp >= cutoff_time]
            if recent_group_errors:
                group_counts.append({
                    "hash": error_hash,
                    "message": recent_group_errors[0].message,
                    "category": recent_group_errors[0].category.value,
                    "count": len(recent_group_errors),
                    "severity": recent_group_errors[0].severity.value
                })
        
        # Sort by count and take top 10
        group_counts.sort(key=lambda x: x["count"], reverse=True)
        top_errors = group_counts[:10]
        
        return {
            "time_period_hours": hours,
            "total_errors": len(recent_errors),
            "errors_per_hour": len(recent_errors) / hours if hours > 0 else 0,
            "by_severity": severity_counts,
            "by_category": category_counts,
            "top_error_groups": top_errors,
            "most_recent_error": recent_errors[-1].to_dict() if recent_errors else None
        }
    
    def get_error_details(self, error_hash: str) -> Optional[Dict[str, Any]]:
        """Get detailed information about a specific error group"""
        if error_hash not in self.error_groups:
            return None
        
        group_errors = self.error_groups[error_hash]
        if not group_errors:
            return None
        
        first_error = group_errors[0]
        
        return {
            "hash": error_hash,
            "message": first_error.message,
            "category": first_error.category.value,
            "severity": first_error.severity.value,
            "endpoint": first_error.endpoint,
            "total_occurrences": len(group_errors),
            "first_occurrence": min(e.timestamp for e in group_errors).isoformat(),
            "last_occurrence": max(e.timestamp for e in group_errors).isoformat(),
            "affected_users": list(set(e.user_id for e in group_errors if e.user_id)),
            "sample_stack_trace": first_error.stack_trace,
            "recent_occurrences": [e.to_dict() for e in sorted(group_errors, key=lambda x: x.timestamp, reverse=True)[:5]]
        }
    
    def clear_old_errors(self, days: int = 7):
        """Clear errors older than the specified number of days"""
        cutoff_time = datetime.utcnow() - timedelta(days=days)
        
        # Clear individual errors
        self.errors = [e for e in self.errors if e.timestamp >= cutoff_time]
        
        # Clear and rebuild error groups
        old_groups = self.error_groups
        self.error_groups = {}
        
        for error_event in self.errors:
            error_hash = error_event.generate_hash()
            if error_hash not in self.error_groups:
                self.error_groups[error_hash] = []
            self.error_groups[error_hash].append(error_event)
        
        cleared_count = len(old_groups) - len(self.error_groups)
        if cleared_count > 0:
            self.logger.info(f"Cleared {cleared_count} old error groups")

# Global error tracker instance
error_tracker = ErrorTracker()

def track_error(
    severity: ErrorSeverity,
    category: ErrorCategory,
    message: str,
    exception: Optional[Exception] = None,
    **kwargs
) -> str:
    """Convenience function to track errors"""
    return error_tracker.track_error(
        severity=severity,
        category=category,
        message=message,
        exception=exception,
        **kwargs
    )

def get_error_statistics(hours: int = 24) -> Dict[str, Any]:
    """Get error statistics"""
    return error_tracker.get_error_statistics(hours)

def get_error_details(error_hash: str) -> Optional[Dict[str, Any]]:
    """Get error details"""
    return error_tracker.get_error_details(error_hash)
