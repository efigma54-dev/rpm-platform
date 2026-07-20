"""
Celery Application for RPM Platform Background Workers
Handles alert escalation, email sending, SMS, and analytics processing
"""

from celery import Celery
import os
import redis
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

# Redis configuration
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

# Create Celery app
celery_app = Celery(
    'rpm_platform',
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=[
        'app.workers.alert_tasks',
        'app.workers.notification_tasks',
        'app.workers.analytics_tasks',
        'app.workers.maintenance_tasks'
    ]
)

# Celery configuration
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
    worker_prefetch_multiplier=1,
    worker_max_tasks_per_child=1000,
    beat_schedule={
        'escalate-unresolved-alerts': {
            'task': 'app.workers.alert_tasks.escalate_unresolved_alerts',
            'schedule': 300.0,  # Every 5 minutes
        },
        'cleanup-old-vitals': {
            'task': 'app.workers.maintenance_tasks.cleanup_old_vitals',
            'schedule': 3600.0,  # Every hour
        },
        'generate-daily-reports': {
            'task': 'app.workers.analytics_tasks.generate_daily_reports',
            'schedule': 86400.0,  # Every day at midnight
        },
        'health-check': {
            'task': 'app.workers.maintenance_tasks.health_check',
            'schedule': 60.0,  # Every minute
        },
    },
)

# Error handling
@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')

# Health check task
@celery_app.task
def health_check():
    """Periodic health check for worker services"""
    try:
        # Check Redis connection
        redis_client = redis.from_url(REDIS_URL)
        redis_client.ping()
        
        # Check database connection
        from app.db import get_database
        db = get_database()
        
        logger.info("Worker health check passed")
        return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}
        
    except Exception as e:
        logger.error(f"Worker health check failed: {e}")
        return {"status": "unhealthy", "error": str(e), "timestamp": datetime.utcnow().isoformat()}
