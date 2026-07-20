import time
import psutil
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional
from dataclasses import dataclass
import json
from pathlib import Path

@dataclass
class MetricPoint:
    timestamp: datetime
    value: float
    tags: Dict[str, str]

class MetricsCollector:
    def __init__(self):
        self.metrics: Dict[str, List[MetricPoint]] = {}
        self.start_time = datetime.now(timezone.utc)
    
    def record_metric(self, name: str, value: float, tags: Optional[Dict[str, str]] = None):
        """Record a metric point"""
        if name not in self.metrics:
            self.metrics[name] = []
        
        point = MetricPoint(
            timestamp=datetime.now(timezone.utc),
            value=value,
            tags=tags or {}
        )
        
        self.metrics[name].append(point)
        
        # Keep only last 1000 points per metric to prevent memory bloat
        if len(self.metrics[name]) > 1000:
            self.metrics[name] = self.metrics[name][-1000:]
    
    def record_api_response_time(self, endpoint: str, response_time: float):
        """Record API response time"""
        self.record_metric("api_response_time", response_time, {"endpoint": endpoint})
    
    def record_database_query_time(self, query_type: str, query_time: float):
        """Record database query time"""
        self.record_metric("database_query_time", query_time, {"query_type": query_type})
    
    def record_error_rate(self, service: str, error_rate: float):
        """Record error rate for a service"""
        self.record_metric("error_rate", error_rate, {"service": service})
    
    def get_system_metrics(self) -> Dict[str, float]:
        """Get current system metrics"""
        return {
            "cpu_percent": psutil.cpu_percent(interval=1),
            "memory_percent": psutil.virtual_memory().percent,
            "disk_percent": psutil.disk_usage('/').percent,
            "load_average": psutil.getloadavg()[0] if hasattr(psutil, 'getloadavg') else 0
        }
    
    def record_system_metrics(self):
        """Record current system metrics"""
        metrics = self.get_system_metrics()
        for name, value in metrics.items():
            self.record_metric(name, value)
    
    def get_metrics_summary(self, metric_name: str, minutes: int = 60) -> Dict:
        """Get summary statistics for a metric"""
        if metric_name not in self.metrics:
            return {}
        
        cutoff_time = datetime.utcnow() - timedelta(minutes=minutes)
        recent_points = [p for p in self.metrics[metric_name] if p.timestamp > cutoff_time]
        
        if not recent_points:
            return {}
        
        values = [p.value for p in recent_points]
        return {
            "count": len(values),
            "min": min(values),
            "max": max(values),
            "avg": sum(values) / len(values),
            "latest": values[-1],
            "period_minutes": minutes
        }
    
    def export_metrics(self, file_path: str):
        """Export metrics to file"""
        export_data = {}
        for name, points in self.metrics.items():
            export_data[name] = [
                {
                    "timestamp": point.timestamp.isoformat(),
                    "value": point.value,
                    "tags": point.tags
                }
                for point in points[-100:]  # Export last 100 points
            ]
        
        with open(file_path, 'w') as f:
            json.dump(export_data, f, indent=2)

# Global metrics collector instance
metrics_collector = MetricsCollector()
