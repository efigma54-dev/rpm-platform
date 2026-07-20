"""
Monitoring and Logging for RPM Platform
"""
import os
import logging
import time
from datetime import datetime
from typing import Dict, Any, Optional
from functools import wraps

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('rpm_platform.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

class PerformanceMonitor:
    """Monitor application performance and health"""
    
    def __init__(self):
        self.start_time = time.time()
        self.request_count = 0
        self.error_count = 0
        self.performance_metrics = {}
    
    def log_request(self, endpoint: str, duration: float, status_code: int):
        """Log API request performance"""
        self.request_count += 1
        
        if endpoint not in self.performance_metrics:
            self.performance_metrics[endpoint] = {
                'count': 0,
                'total_duration': 0,
                'avg_duration': 0,
                'errors': 0
            }
        
        metrics = self.performance_metrics[endpoint]
        metrics['count'] += 1
        metrics['total_duration'] += duration
        metrics['avg_duration'] = metrics['total_duration'] / metrics['count']
        
        if status_code >= 400:
            metrics['errors'] += 1
            self.error_count += 1
        
        logger.info(f"API Request: {endpoint} - {duration:.3f}s - Status: {status_code}")
    
    def get_health_status(self) -> Dict[str, Any]:
        """Get overall health status"""
        uptime = time.time() - self.start_time
        error_rate = (self.error_count / self.request_count * 100) if self.request_count > 0 else 0
        
        return {
            'uptime_seconds': uptime,
            'total_requests': self.request_count,
            'total_errors': self.error_count,
            'error_rate_percent': error_rate,
            'status': 'healthy' if error_rate < 5 else 'degraded',
            'performance_metrics': self.performance_metrics
        }

class SecurityMonitor:
    """Monitor security events and anomalies"""
    
    def __init__(self):
        self.suspicious_activities = []
        self.failed_logins = 0
        self.blocked_requests = 0
    
    def log_security_event(self, event_type: str, details: Dict[str, Any]):
        """Log security event"""
        event = {
            'timestamp': datetime.now().isoformat(),
            'type': event_type,
            'details': details,
            'severity': self._get_severity(event_type)
        }
        
        self.suspicious_activities.append(event)
        logger.warning(f"Security Event: {event_type} - {details}")
        
        # Keep only last 100 events
        if len(self.suspicious_activities) > 100:
            self.suspicious_activities = self.suspicious_activities[-100:]
    
    def _get_severity(self, event_type: str) -> str:
        """Get severity level for event type"""
        severity_map = {
            'failed_login': 'medium',
            'blocked_request': 'low',
            'suspicious_activity': 'high',
            'authentication_error': 'medium',
            'unauthorized_access': 'high'
        }
        return severity_map.get(event_type, 'medium')
    
    def get_security_status(self) -> Dict[str, Any]:
        """Get security monitoring status"""
        recent_events = [
            event for event in self.suspicious_activities
            if (datetime.now() - datetime.fromisoformat(event['timestamp'])).seconds < 3600
        ]
        
        return {
            'total_events': len(self.suspicious_activities),
            'recent_events': len(recent_events),
            'failed_logins': self.failed_logins,
            'blocked_requests': self.blocked_requests,
            'recent_suspicious': [e for e in recent_events if e['severity'] == 'high'],
            'status': 'secure' if len(recent_events) < 10 else 'alert'
        }

def monitor_performance(func):
    """Decorator to monitor function performance"""
    @wraps(func)
    def wrapper(*args, **kwargs):
        start_time = time.time()
        try:
            result = func(*args, **kwargs)
            duration = time.time() - start_time
            logger.info(f"Function {func.__name__} executed in {duration:.3f}s")
            return result
        except Exception as e:
            duration = time.time() - start_time
            logger.error(f"Function {func.__name__} failed after {duration:.3f}s: {str(e)}")
            raise
    return wrapper

# Global monitoring instances
performance_monitor = PerformanceMonitor()
security_monitor = SecurityMonitor()

def log_authentication_attempt(user_id: str, provider: str, success: bool, ip_address: str = None):
    """Log authentication attempts"""
    event_data = {
        'user_id': user_id,
        'provider': provider,
        'success': success,
        'ip_address': ip_address,
        'timestamp': datetime.now().isoformat()
    }
    
    if success:
        logger.info(f"Authentication Success: {provider} - {user_id}")
    else:
        logger.warning(f"Authentication Failed: {provider} - {user_id}")
        security_monitor.failed_logins += 1
        security_monitor.log_security_event('failed_login', event_data)

def log_api_request(endpoint: str, method: str, status_code: int, user_id: str = None):
    """Log API requests"""
    duration = 0.1  # Mock duration - in real implementation, measure actual time
    performance_monitor.log_request(endpoint, duration, status_code)
    
    if status_code == 401:
        security_monitor.log_security_event('unauthorized_access', {
            'endpoint': endpoint,
            'method': method,
            'user_id': user_id
        })
    elif status_code == 403:
        security_monitor.blocked_requests += 1
        security_monitor.log_security_event('blocked_request', {
            'endpoint': endpoint,
            'method': method
        })

def get_system_health() -> Dict[str, Any]:
    """Get comprehensive system health"""
    return {
        'timestamp': datetime.now().isoformat(),
        'performance': performance_monitor.get_health_status(),
        'security': security_monitor.get_security_status(),
        'environment': os.getenv('APP_ENV', 'development'),
        'version': '1.0.0'
    }
