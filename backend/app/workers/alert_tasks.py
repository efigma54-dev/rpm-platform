"""
Alert Processing Tasks for RPM Platform
Handles alert escalation, notification, and processing
"""

from celery import current_task
from app.workers.celery_app import celery_app
from datetime import datetime, timedelta
import logging
import json
from typing import Dict, List, Optional

logger = logging.getLogger(__name__)

@celery_app.task(bind=True, max_retries=3)
def process_alert(self, alert_data: Dict):
    """Process and escalate alerts based on severity and rules"""
    try:
        alert_id = alert_data.get('id')
        severity = alert_data.get('severity', 'info')
        patient_id = alert_data.get('patient_id')
        
        logger.info(f"Processing alert {alert_id} with severity {severity}")
        
        # Update task status
        self.update_state(
            state='PROCESSING',
            meta={'alert_id': alert_id, 'severity': severity, 'progress': 25}
        )
        
        # Determine escalation level
        escalation_level = determine_escalation_level(alert_data)
        
        self.update_state(
            state='PROCESSING',
            meta={'alert_id': alert_id, 'escalation_level': escalation_level, 'progress': 50}
        )
        
        # Send notifications based on escalation level
        notifications_sent = send_alert_notifications(alert_data, escalation_level)
        
        self.update_state(
            state='PROCESSING',
            meta={'alert_id': alert_id, 'notifications_sent': notifications_sent, 'progress': 75}
        )
        
        # Update alert status in database
        update_alert_status(alert_id, 'processed', notifications_sent)
        
        logger.info(f"Alert {alert_id} processed successfully")
        
        return {
            'alert_id': alert_id,
            'status': 'processed',
            'escalation_level': escalation_level,
            'notifications_sent': notifications_sent,
            'processed_at': datetime.utcnow().isoformat()
        }
        
    except Exception as exc:
        logger.error(f"Alert processing failed: {exc}")
        raise self.retry(exc=exc, countdown=60)

@celery_app.task
def escalate_unresolved_alerts():
    """Find and escalate unresolved critical alerts"""
    try:
        # Find unresolved critical alerts older than threshold
        threshold_time = datetime.utcnow() - timedelta(minutes=15)
        
        unresolved_alerts = get_unresolved_critical_alerts(threshold_time)
        
        escalated_count = 0
        for alert in unresolved_alerts:
            # Escalate to next level
            escalate_alert(alert)
            escalated_count += 1
            
        logger.info(f"Escalated {escalated_count} unresolved alerts")
        
        return {
            'escalated_count': escalated_count,
            'checked_at': datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Alert escalation failed: {e}")
        raise

@celery_app.task
def send_alert_notifications(alert_data: Dict, escalation_level: str):
    """Send notifications through appropriate channels"""
    notifications = []
    
    try:
        # Email notification
        if escalation_level in ['high', 'critical']:
            email_result = send_email_alert(alert_data)
            notifications.append({'type': 'email', 'status': email_result})
        
        # SMS notification for critical alerts
        if escalation_level == 'critical':
            sms_result = send_sms_alert(alert_data)
            notifications.append({'type': 'sms', 'status': sms_result})
        
        # Push notification
        push_result = send_push_notification(alert_data)
        notifications.append({'type': 'push', 'status': push_result})
        
        # Webhook notification for external systems
        webhook_result = send_webhook_alert(alert_data)
        notifications.append({'type': 'webhook', 'status': webhook_result})
        
        return notifications
        
    except Exception as e:
        logger.error(f"Notification sending failed: {e}")
        return []

# Helper functions
def determine_escalation_level(alert_data: Dict) -> str:
    """Determine escalation level based on alert rules"""
    severity = alert_data.get('severity', 'info')
    created_at = alert_data.get('created_at')
    
    if severity == 'critical':
        return 'critical'
    elif severity == 'warning':
        # Check if warning has been active for more than 30 minutes
        if created_at and datetime.fromisoformat(created_at) < datetime.utcnow() - timedelta(minutes=30):
            return 'high'
        return 'medium'
    else:
        return 'low'

def send_email_alert(alert_data: Dict) -> str:
    """Send email alert notification"""
    try:
        # Implementation would integrate with email service
        patient_id = alert_data.get('patient_id')
        alert_message = alert_data.get('message', 'Alert triggered')
        
        # Get responsible medical staff
        medical_staff = get_responsible_staff(patient_id)
        
        # Send emails
        for staff in medical_staff:
            # Email sending logic here
            logger.info(f"Email alert sent to {staff['email']}")
        
        return 'sent'
        
    except Exception as e:
        logger.error(f"Email alert failed: {e}")
        return 'failed'

def send_sms_alert(alert_data: Dict) -> str:
    """Send SMS alert for critical alerts"""
    try:
        patient_id = alert_data.get('patient_id')
        alert_message = alert_data.get('message', 'Critical alert')
        
        # Get on-call staff
        on_call_staff = get_on_call_staff(patient_id)
        
        # Send SMS
        for staff in on_call_staff:
            # SMS sending logic here
            logger.info(f"SMS alert sent to {staff['phone']}")
        
        return 'sent'
        
    except Exception as e:
        logger.error(f"SMS alert failed: {e}")
        return 'failed'

def send_push_notification(alert_data: Dict) -> str:
    """Send push notification"""
    try:
        # Implementation for push notifications
        logger.info(f"Push notification sent for alert {alert_data.get('id')}")
        return 'sent'
        
    except Exception as e:
        logger.error(f"Push notification failed: {e}")
        return 'failed'

def send_webhook_alert(alert_data: Dict) -> str:
    """Send webhook to external monitoring systems"""
    try:
        # Implementation for webhook calls
        logger.info(f"Webhook sent for alert {alert_data.get('id')}")
        return 'sent'
        
    except Exception as e:
        logger.error(f"Webhook alert failed: {e}")
        return 'failed'

# Database helper functions (implement based on your database layer)
def get_unresolved_critical_alerts(threshold_time: datetime) -> List[Dict]:
    """Get unresolved critical alerts older than threshold"""
    # Implementation would query your database
    return []

def escalate_alert(alert: Dict):
    """Escalate alert to next level"""
    # Implementation would update alert escalation level
    logger.info(f"Alert {alert.get('id')} escalated")

def update_alert_status(alert_id: str, status: str, notifications: List):
    """Update alert status in database"""
    # Implementation would update your database
    logger.info(f"Alert {alert_id} status updated to {status}")

def get_responsible_staff(patient_id: str) -> List[Dict]:
    """Get medical staff responsible for patient"""
    # Implementation would query your database
    return []

def get_on_call_staff(patient_id: str) -> List[Dict]:
    """Get on-call medical staff"""
    # Implementation would query your database
    return []
