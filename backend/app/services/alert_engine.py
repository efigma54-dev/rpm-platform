"""
MediPulse Alert Engine
Monitors vital signs and generates alerts based on configurable thresholds
"""

from typing import Dict, List, Optional, Tuple
from datetime import datetime, timedelta
from app.db.supabase import supabase_client
from app.services.ai_service import ai_service
import logging

logger = logging.getLogger(__name__)

class AlertThresholds:
    """Configurable alert thresholds for vital signs"""
    
    CRITICAL_THRESHOLDS = {
        'heart_rate': {'min': 50, 'max': 120},
        'spo2': {'min': 90, 'max': 100},
        'systolic_bp': {'min': 80, 'max': 180},
        'diastolic_bp': {'min': 40, 'max': 110},
        'temperature': {'min': 35.0, 'max': 39.5},
        'respiratory_rate': {'min': 8, 'max': 32}
    }
    
    WARNING_THRESHOLDS = {
        'heart_rate': {'min': 60, 'max': 100},
        'spo2': {'min': 94, 'max': 100},
        'systolic_bp': {'min': 90, 'max': 140},
        'diastolic_bp': {'min': 60, 'max': 90},
        'temperature': {'min': 36.0, 'max': 38.0},
        'respiratory_rate': {'min': 12, 'max': 24}
    }

class AlertEngine:
    """Main alert engine for processing vital signs"""
    
    def __init__(self):
        self.thresholds = AlertThresholds()
        self.recent_alerts = {}  # Track recent alerts to avoid duplicates
    
    def check_vital_thresholds(self, patient_id: str, vital_reading: Dict) -> List[Dict]:
        """Check vital reading against thresholds and generate alerts"""
        alerts = []
        
        for vital, value in vital_reading.items():
            if vital in ['id', 'patient_id', 'timestamp', 'created_at']:
                continue
                
            # Check critical thresholds
            critical_min = self.thresholds.CRITICAL_THRESHOLDS.get(vital, {}).get('min')
            critical_max = self.thresholds.CRITICAL_THRESHOLDS.get(vital, {}).get('max')
            
            if critical_min is not None and value < critical_min:
                alert = self._create_alert(
                    patient_id, vital, value, 'critical', 
                    f"{vital.replace('_', ' ').title()} critically low",
                    f"Value: {value} (threshold: < {critical_min})"
                )
                alerts.append(alert)
            elif critical_max is not None and value > critical_max:
                alert = self._create_alert(
                    patient_id, vital, value, 'critical',
                    f"{vital.replace('_', ' ').title()} critically high",
                    f"Value: {value} (threshold: > {critical_max})"
                )
                alerts.append(alert)
            
            # Check warning thresholds (only if not critical)
            else:
                warning_min = self.thresholds.WARNING_THRESHOLDS.get(vital, {}).get('min')
                warning_max = self.thresholds.WARNING_THRESHOLDS.get(vital, {}).get('max')
                
                if warning_min is not None and value < warning_min:
                    alert = self._create_alert(
                        patient_id, vital, value, 'warning',
                        f"{vital.replace('_', ' ').title()} low",
                        f"Value: {value} (threshold: < {warning_min})"
                    )
                    alerts.append(alert)
                elif warning_max is not None and value > warning_max:
                    alert = self._create_alert(
                        patient_id, vital, value, 'warning',
                        f"{vital.replace('_', ' ').title()} high",
                        f"Value: {value} (threshold: > {warning_max})"
                    )
                    alerts.append(alert)
        
        return alerts
    
    def _create_alert(self, patient_id: str, vital_type: str, vital_value: float, 
                     severity: str, title: str, message: str) -> Dict:
        """Create an alert dictionary"""
        alert_key = f"{patient_id}_{vital_type}_{severity}"
        
        # Check if we recently generated similar alert (avoid spam)
        now = datetime.utcnow()
        if alert_key in self.recent_alerts:
            last_alert_time = self.recent_alerts[alert_key]
            if now - last_alert_time < timedelta(minutes=5):
                return None  # Skip duplicate alert
        
        self.recent_alerts[alert_key] = now
        
        # Clean old entries from recent_alerts
        self._cleanup_recent_alerts()
        
        return {
            'patient_id': patient_id,
            'severity': severity,
            'title': title,
            'message': message,
            'vital_type': vital_type,
            'vital_value': vital_value,
            'threshold_breached': self._get_threshold_value(vital_type, severity, vital_value),
            'status': 'active',
            'created_at': now.isoformat()
        }
    
    def _get_threshold_value(self, vital_type: str, severity: str, value: float) -> float:
        """Get the threshold value that was breached"""
        thresholds = (self.thresholds.CRITICAL_THRESHOLDS if severity == 'critical' 
                     else self.thresholds.WARNING_THRESHOLDS)
        
        if vital_type not in thresholds:
            return 0.0
        
        min_threshold = thresholds[vital_type].get('min')
        max_threshold = thresholds[vital_type].get('max')
        
        if min_threshold is not None and value < min_threshold:
            return min_threshold
        elif max_threshold is not None and value > max_threshold:
            return max_threshold
        
        return 0.0
    
    def _cleanup_recent_alerts(self):
        """Remove old entries from recent alerts tracking"""
        cutoff_time = datetime.utcnow() - timedelta(minutes=10)
        
        keys_to_remove = []
        for key, timestamp in self.recent_alerts.items():
            if timestamp < cutoff_time:
                keys_to_remove.append(key)
        
        for key in keys_to_remove:
            del self.recent_alerts[key]
    
    async def process_vital_reading(self, patient_id: str, vital_reading: Dict):
        """Process a new vital reading and generate alerts if needed"""
        try:
            # Get basic threshold-based alerts
            threshold_alerts = self.check_vital_thresholds(patient_id, vital_reading)
            
            # Generate AI-powered alerts for complex patterns
            ai_alerts = await self._generate_ai_alerts(patient_id, vital_reading)
            
            # Combine and save all alerts
            all_alerts = [alert for alert in threshold_alerts + ai_alerts if alert]
            
            for alert in all_alerts:
                await self._save_alert(alert)
                logger.info(f"Generated {alert['severity']} alert for patient {patient_id}: {alert['title']}")
        
        except Exception as e:
            logger.error(f"Error processing vital reading for patient {patient_id}: {e}")
    
    async def _generate_ai_alerts(self, patient_id: str, vital_reading: Dict) -> List[Dict]:
        """Generate AI-powered alerts based on vital patterns"""
        try:
            # Get recent vitals for context
            recent_vitals_response = supabase_client.table("vitals")\
                .select("*")\
                .eq("patient_id", patient_id)\
                .order("timestamp", desc=True)\
                .limit(10)\
                .execute()
            
            recent_vitals = recent_vitals_response.data or []
            
            # Get patient data
            patient_response = supabase_client.table("patients")\
                .select("*")\
                .eq("id", patient_id)\
                .single()\
                .execute()
            
            patient_data = patient_response.data or {}
            
            # Get active alerts
            active_alerts_response = supabase_client.table("alerts")\
                .select("*")\
                .eq("patient_id", patient_id)\
                .eq("status", "active")\
                .order("created_at", desc=True)\
                .execute()
            
            active_alerts = active_alerts_response.data or []
            
            # Generate AI insights
            ai_insights = await ai_service.analyze_vital_trends(patient_id, recent_vitals)
            
            if not ai_insights:
                return []
            
            ai_alerts = []
            
            # Generate alerts based on AI trend analysis
            for vital_type, trend_data in ai_insights.items():
                if trend_data.get('trend') == 'worsening' and trend_data.get('change_percent', 0) > 15:
                    alert = self._create_ai_alert(
                        patient_id, 
                        vital_type, 
                        'warning',
                        f"Deteriorating {vital_type.replace('_', ' ').title()} Trend",
                        f"{vital_type.replace('_', ' ').title()} has worsened by {trend_data.get('change_percent', 0)}% in recent readings",
                        vital_reading.get(vital_type, 0),
                        trend_data.get('recent_avg', 0)
                    )
                    ai_alerts.append(alert)
                elif trend_data.get('trend') == 'worsening' and trend_data.get('change_percent', 0) > 30:
                    alert = self._create_ai_alert(
                        patient_id, 
                        vital_type, 
                        'critical',
                        f"Critical {vital_type.replace('_', ' ').title()} Deterioration",
                        f"{vital_type.replace('_', ' ').title()} has significantly worsened by {trend_data.get('change_percent', 0)}% - immediate review required",
                        vital_reading.get(vital_type, 0),
                        trend_data.get('recent_avg', 0)
                    )
                    ai_alerts.append(alert)
            
            return ai_alerts
            
        except Exception as e:
            logger.error(f"Error generating AI alerts: {e}")
            return []
    
    def _create_ai_alert(self, patient_id: str, vital_type: str, severity: str, 
                       title: str, message: str, vital_value: float) -> Dict:
        """Create an AI-generated alert"""
        return {
            'patient_id': patient_id,
            'severity': severity,
            'title': title,
            'message': message,
            'vital_type': vital_type,
            'vital_value': vital_value,
            'threshold_breached': vital_value,  # AI alerts use current value as reference
            'status': 'active',
            'created_at': datetime.utcnow().isoformat()
        }
    
    async def _save_alert(self, alert: Dict):
        """Save alert to database"""
        try:
            response = supabase_client.table('alerts').insert(alert).execute()
            if not response.data:
                logger.error(f"Failed to save alert: {alert}")
        except Exception as e:
            logger.error(f"Database error saving alert: {e}")

# Global alert engine instance
alert_engine = AlertEngine()
