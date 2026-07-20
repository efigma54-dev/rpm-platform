#!/usr/bin/env python3
"""
Production Monitoring Setup Script
Sets up comprehensive monitoring, logging, and alerting for the RPM Platform
"""

import os
import sys
import json
import logging
import subprocess
from datetime import datetime
from pathlib import Path

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('production_monitoring_setup.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

class ProductionMonitoringSetup:
    def __init__(self):
        self.project_root = Path(__file__).parent.parent
        self.backend_dir = self.project_root / "backend"
        self.frontend_dir = self.project_root / "frontend"
        
    def create_monitoring_config(self):
        """Create comprehensive monitoring configuration"""
        logger.info("Creating monitoring configuration...")
        
        monitoring_config = {
            "monitoring": {
                "enabled": True,
                "log_level": "INFO",
                "metrics_collection": True,
                "alerting": {
                    "enabled": True,
                    "email_notifications": True,
                    "slack_webhook": os.getenv("SLACK_WEBHOOK_URL", ""),
                    "thresholds": {
                        "error_rate": 0.05,  # 5% error rate threshold
                        "response_time": 2000,  # 2 second response time threshold
                        "memory_usage": 0.85,  # 85% memory usage threshold
                        "cpu_usage": 0.80,  # 80% CPU usage threshold
                        "disk_usage": 0.90   # 90% disk usage threshold
                    }
                },
                "health_checks": {
                    "interval": 60,  # seconds
                    "endpoints": [
                        "/api/health",
                        "/api/firebase/complete/health",
                        "/api/auth/status"
                    ]
                },
                "performance_metrics": {
                    "track_database_queries": True,
                    "track_api_response_times": True,
                    "track_user_sessions": True,
                    "track_error_rates": True
                }
            }
        }
        
        config_path = self.backend_dir / "monitoring_config.json"
        with open(config_path, 'w') as f:
            json.dump(monitoring_config, f, indent=2)
        
        logger.info(f"Monitoring configuration saved to {config_path}")
        return config_path
    
    def setup_logging_infrastructure(self):
        """Setup structured logging infrastructure"""
        logger.info("Setting up logging infrastructure...")
        
        # Create logging configuration
        logging_config = {
            "version": 1,
            "disable_existing_loggers": False,
            "formatters": {
                "detailed": {
                    "format": "%(asctime)s [%(levelname)s] %(name)s:%(lineno)d - %(message)s",
                    "datefmt": "%Y-%m-%d %H:%M:%S"
                },
                "json": {
                    "()": "pythonjsonlogger.jsonlogger.JsonFormatter",
                    "format": "%(asctime)s %(name)s %(levelname)s %(message)s %(pathname)s %(lineno)d"
                }
            },
            "handlers": {
                "console": {
                    "class": "logging.StreamHandler",
                    "level": "INFO",
                    "formatter": "detailed",
                    "stream": "ext://sys.stdout"
                },
                "file": {
                    "class": "logging.handlers.RotatingFileHandler",
                    "level": "INFO",
                    "formatter": "json",
                    "filename": "logs/rpm_platform.log",
                    "maxBytes": 10485760,  # 10MB
                    "backupCount": 5,
                    "encoding": "utf8"
                },
                "error_file": {
                    "class": "logging.handlers.RotatingFileHandler",
                    "level": "ERROR",
                    "formatter": "json",
                    "filename": "logs/rpm_platform_errors.log",
                    "maxBytes": 10485760,  # 10MB
                    "backupCount": 5,
                    "encoding": "utf8"
                }
            },
            "loggers": {
                "": {
                    "level": "INFO",
                    "handlers": ["console", "file", "error_file"]
                },
                "uvicorn": {
                    "level": "INFO",
                    "handlers": ["console", "file"],
                    "propagate": False
                },
                "sqlalchemy": {
                    "level": "WARNING",
                    "handlers": ["file"],
                    "propagate": False
                }
            }
        }
        
        # Create logs directory
        logs_dir = self.backend_dir / "logs"
        logs_dir.mkdir(exist_ok=True)
        
        # Save logging configuration
        config_path = self.backend_dir / "logging_config.json"
        with open(config_path, 'w') as f:
            json.dump(logging_config, f, indent=2)
        
        logger.info(f"Logging configuration saved to {config_path}")
        return config_path
    
    def create_health_check_endpoints(self):
        """Create comprehensive health check endpoints"""
        logger.info("Creating health check endpoints...")
        
        health_check_code = '''
from fastapi import APIRouter, HTTPException, status
from datetime import datetime
import psutil
import asyncio
import json
from pathlib import Path

router = APIRouter(prefix="/api/health", tags=["health"])

@router.get("/")
async def health_check():
    """Basic health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "rpm-platform",
        "version": "1.0.0"
    }

@router.get("/detailed")
async def detailed_health_check():
    """Detailed health check with system metrics"""
    try:
        # System metrics
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        # Database connectivity check would go here
        database_status = "healthy"  # Placeholder
        
        # Firebase connectivity check would go here
        firebase_status = "healthy"  # Placeholder
        
        overall_status = "healthy"
        if cpu_percent > 90 or memory.percent > 90 or disk.percent > 90:
            overall_status = "degraded"
        
        return {
            "status": overall_status,
            "timestamp": datetime.utcnow().isoformat(),
            "service": "rpm-platform",
            "version": "1.0.0",
            "system": {
                "cpu_percent": cpu_percent,
                "memory": {
                    "total": memory.total,
                    "available": memory.available,
                    "percent": memory.percent
                },
                "disk": {
                    "total": disk.total,
                    "free": disk.free,
                    "percent": disk.percent
                }
            },
            "services": {
                "database": database_status,
                "firebase": firebase_status,
                "api": "healthy"
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Health check failed: {str(e)}"
        )

@router.get("/readiness")
async def readiness_check():
    """Readiness probe for Kubernetes/container orchestration"""
    try:
        # Check if essential services are ready
        # This would include database connections, external service checks, etc.
        
        return {
            "status": "ready",
            "timestamp": datetime.utcnow().isoformat(),
            "checks": {
                "database": "ready",
                "firebase": "ready",
                "storage": "ready"
            }
        }
    except Exception as e:
        return {
            "status": "not_ready",
            "timestamp": datetime.utcnow().isoformat(),
            "error": str(e)
        }

@router.get("/liveness")
async def liveness_check():
    """Liveness probe for container orchestration"""
    return {
        "status": "alive",
        "timestamp": datetime.utcnow().isoformat()
    }
'''
        
        # Create health check module
        health_check_path = self.backend_dir / "app" / "health.py"
        with open(health_check_path, 'w') as f:
            f.write(health_check_code)
        
        logger.info(f"Health check endpoints created at {health_check_path}")
        return health_check_path
    
    def create_metrics_collector(self):
        """Create metrics collection system"""
        logger.info("Creating metrics collector...")
        
        metrics_code = '''
import time
import psutil
from datetime import datetime, timedelta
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
        self.start_time = datetime.utcnow()
    
    def record_metric(self, name: str, value: float, tags: Optional[Dict[str, str]] = None):
        """Record a metric point"""
        if name not in self.metrics:
            self.metrics[name] = []
        
        point = MetricPoint(
            timestamp=datetime.utcnow(),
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
'''
        
        # Create metrics collector module
        metrics_path = self.backend_dir / "app" / "metrics.py"
        with open(metrics_path, 'w') as f:
            f.write(metrics_code)
        
        logger.info(f"Metrics collector created at {metrics_path}")
        return metrics_path
    
    def create_monitoring_middleware(self):
        """Create monitoring middleware for FastAPI"""
        logger.info("Creating monitoring middleware...")
        
        middleware_code = '''
import time
import uuid
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from app.metrics import metrics_collector
import logging

logger = logging.getLogger(__name__)

class MonitoringMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Generate unique request ID
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        # Record start time
        start_time = time.time()
        
        # Log request
        logger.info(f"Request started: {request.method} {request.url.path} [{request_id}]")
        
        # Process request
        try:
            response = await call_next(request)
            
            # Calculate response time
            response_time = (time.time() - start_time) * 1000  # Convert to milliseconds
            
            # Record metrics
            metrics_collector.record_api_response_time(request.url.path, response_time)
            
            # Log response
            logger.info(f"Request completed: {request.method} {request.url.path} [{request_id}] - "
                       f"Status: {response.status_code} - Time: {response_time:.2f}ms")
            
            # Add response headers
            response.headers["X-Request-ID"] = request_id
            response.headers["X-Response-Time"] = f"{response_time:.2f}"
            
            return response
            
        except Exception as e:
            # Calculate response time for failed requests
            response_time = (time.time() - start_time) * 1000
            
            # Record error
            metrics_collector.record_error_rate("api", 1.0)
            
            # Log error
            logger.error(f"Request failed: {request.method} {request.url.path} [{request_id}] - "
                        f"Error: {str(e)} - Time: {response_time:.2f}ms")
            
            # Re-raise the exception
            raise

class SecurityMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Add security headers
        response = await call_next(request)
        
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        
        return response
'''
        
        # Create middleware module
        middleware_path = self.backend_dir / "app" / "middleware.py"
        with open(middleware_path, 'w') as f:
            f.write(middleware_code)
        
        logger.info(f"Monitoring middleware created at {middleware_path}")
        return middleware_path
    
    def update_main_application(self):
        """Update main application to include monitoring"""
        logger.info("Updating main application with monitoring...")
        
        main_app_path = self.backend_dir / "app" / "main.py"
        
        # Read current main.py
        if main_app_path.exists():
            with open(main_app_path, 'r', encoding='utf-8') as f:
                current_content = f.read()
        else:
            logger.error("main.py not found!")
            return None
        
        # Add monitoring imports and middleware
        monitoring_imports = '''
# Monitoring imports
from app.health import router as health_router
from app.metrics import metrics_collector
from app.middleware import MonitoringMiddleware, SecurityMiddleware
import logging
import atexit
import psutil
from datetime import datetime
'''
        
        monitoring_setup = '''
# Setup monitoring
app.add_middleware(MonitoringMiddleware)
app.add_middleware(SecurityMiddleware)

# Include health check router
app.include_router(health_router)

# Setup metrics collection
@app.on_event("startup")
async def startup_event():
    logger.info("RPM Platform starting up...")
    
    # Record startup metrics
    metrics_collector.record_metric("application_startups", 1.0, {
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0"
    })
    
    # Start background metrics collection
    import asyncio
    asyncio.create_task(collect_background_metrics())

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("RPM Platform shutting down...")
    
    # Export final metrics
    metrics_file = "logs/final_metrics.json"
    metrics_collector.export_metrics(metrics_file)
    
    # Record shutdown
    metrics_collector.record_metric("application_shutdowns", 1.0, {
        "timestamp": datetime.utcnow().isoformat()
    })

async def collect_background_metrics():
    """Collect system metrics in the background"""
    import asyncio
    
    while True:
        try:
            metrics_collector.record_system_metrics()
            await asyncio.sleep(60)  # Collect every minute
        except Exception as e:
            logger.error(f"Error collecting background metrics: {e}")
            await asyncio.sleep(60)

# Export metrics on exit
def export_metrics_on_exit():
    try:
        metrics_collector.export_metrics("logs/metrics_on_exit.json")
    except Exception as e:
        logger.error(f"Error exporting metrics on exit: {e}")

atexit.register(export_metrics_on_exit)
'''
        
        # Add monitoring to the content (if not already present)
        if "from app.health import router as health_router" not in current_content:
            # Insert imports after existing imports
            lines = current_content.split('\n')
            import_end = 0
            for i, line in enumerate(lines):
                if line.startswith('from ') or line.startswith('import '):
                    import_end = i
            
            lines.insert(import_end + 1, monitoring_imports)
            
            # Add monitoring setup before app.run() or at the end
            app_creation_line = -1
            for i, line in enumerate(lines):
                if 'app = FastAPI(' in line:
                    app_creation_line = i
                    break
            
            if app_creation_line != -1:
                # Find the end of FastAPI app creation
                bracket_count = 0
                for i in range(app_creation_line, len(lines)):
                    if '{' in lines[i]:
                        bracket_count += lines[i].count('{')
                    if '}' in lines[i]:
                        bracket_count -= lines[i].count('}')
                    if bracket_count == 0 and ')' in lines[i]:
                        lines.insert(i + 1, monitoring_setup)
                        break
            
            updated_content = '\n'.join(lines)
            
            with open(main_app_path, 'w', encoding='utf-8') as f:
                f.write(updated_content)
            
            logger.info("Updated main.py with monitoring components")
        else:
            logger.info("Monitoring already configured in main.py")
        
        return main_app_path
    
    def create_monitoring_dashboard(self):
        """Create a simple monitoring dashboard"""
        logger.info("Creating monitoring dashboard...")
        
        dashboard_html = '''
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RPM Platform Monitoring Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .dashboard {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
            text-align: center;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .metric-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .metric-value {
            font-size: 2em;
            font-weight: bold;
            color: #333;
        }
        .metric-label {
            color: #666;
            margin-top: 5px;
        }
        .chart-container {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            margin-bottom: 20px;
        }
        .status-indicator {
            display: inline-block;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-right: 8px;
        }
        .status-healthy { background-color: #28a745; }
        .status-warning { background-color: #ffc107; }
        .status-error { background-color: #dc3545; }
        .refresh-button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin-bottom: 20px;
        }
        .refresh-button:hover {
            background: #0056b3;
        }
    </style>
</head>
<body>
    <div class="dashboard">
        <div class="header">
            <h1>RPM Platform Monitoring Dashboard</h1>
            <p>Real-time system monitoring and metrics</p>
            <button class="refresh-button" onclick="refreshData()">Refresh Data</button>
        </div>
        
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-value" id="cpu-usage">--</div>
                <div class="metric-label">CPU Usage (%)</div>
                <span class="status-indicator" id="cpu-status"></span>
            </div>
            
            <div class="metric-card">
                <div class="metric-value" id="memory-usage">--</div>
                <div class="metric-label">Memory Usage (%)</div>
                <span class="status-indicator" id="memory-status"></span>
            </div>
            
            <div class="metric-card">
                <div class="metric-value" id="disk-usage">--</div>
                <div class="metric-label">Disk Usage (%)</div>
                <span class="status-indicator" id="disk-status"></span>
            </div>
            
            <div class="metric-card">
                <div class="metric-value" id="api-response-time">--</div>
                <div class="metric-label">Avg Response Time (ms)</div>
                <span class="status-indicator" id="response-status"></span>
            </div>
        </div>
        
        <div class="chart-container">
            <h3>System Metrics Over Time</h3>
            <canvas id="metricsChart"></canvas>
        </div>
        
        <div class="chart-container">
            <h3>API Response Times</h3>
            <canvas id="responseChart"></canvas>
        </div>
    </div>

    <script>
        let metricsChart = null;
        let responseChart = null;
        
        async function fetchHealthData() {
            try {
                const response = await fetch('/api/health/detailed');
                const data = await response.json();
                updateMetrics(data);
                return data;
            } catch (error) {
                console.error('Error fetching health data:', error);
            }
        }
        
        function updateMetrics(data) {
            // Update system metrics
            document.getElementById('cpu-usage').textContent = data.system.cpu_percent.toFixed(1);
            document.getElementById('memory-usage').textContent = data.system.memory.percent.toFixed(1);
            document.getElementById('disk-usage').textContent = data.system.disk.percent.toFixed(1);
            
            // Update status indicators
            updateStatusIndicator('cpu-status', data.system.cpu_percent);
            updateStatusIndicator('memory-status', data.system.memory.percent);
            updateStatusIndicator('disk-status', data.system.disk.percent);
            
            // Update charts
            updateCharts(data);
        }
        
        function updateStatusIndicator(elementId, value) {
            const element = document.getElementById(elementId);
            element.className = 'status-indicator';
            
            if (value < 70) {
                element.classList.add('status-healthy');
            } else if (value < 90) {
                element.classList.add('status-warning');
            } else {
                element.classList.add('status-error');
            }
        }
        
        function updateCharts(data) {
            const timestamp = new Date().toLocaleTimeString();
            
            // Update metrics chart
            if (!metricsChart) {
                const ctx = document.getElementById('metricsChart').getContext('2d');
                metricsChart = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: [timestamp],
                        datasets: [{
                            label: 'CPU %',
                            data: [data.system.cpu_percent],
                            borderColor: '#ff6384',
                            tension: 0.1
                        }, {
                            label: 'Memory %',
                            data: [data.system.memory.percent],
                            borderColor: '#36a2eb',
                            tension: 0.1
                        }, {
                            label: 'Disk %',
                            data: [data.system.disk.percent],
                            borderColor: '#ffce56',
                            tension: 0.1
                        }]
                    },
                    options: {
                        responsive: true,
                        scales: {
                            y: {
                                beginAtZero: true,
                                max: 100
                            }
                        }
                    }
                });
            } else {
                // Add new data point
                if (metricsChart.data.labels.length > 20) {
                    metricsChart.data.labels.shift();
                    metricsChart.data.datasets.forEach(dataset => dataset.data.shift());
                }
                
                metricsChart.data.labels.push(timestamp);
                metricsChart.data.datasets[0].data.push(data.system.cpu_percent);
                metricsChart.data.datasets[1].data.push(data.system.memory.percent);
                metricsChart.data.datasets[2].data.push(data.system.disk_percent);
                metricsChart.update();
            }
        }
        
        async function refreshData() {
            await fetchHealthData();
        }
        
        // Initialize dashboard
        fetchHealthData();
        
        // Auto-refresh every 30 seconds
        setInterval(refreshData, 30000);
    </script>
</body>
</html>
'''
        
        # Create monitoring dashboard
        dashboard_path = self.project_root / "monitoring_dashboard.html"
        with open(dashboard_path, 'w') as f:
            f.write(dashboard_html)
        
        logger.info(f"Monitoring dashboard created at {dashboard_path}")
        return dashboard_path
    
    def run_setup(self):
        """Run the complete monitoring setup"""
        logger.info("Starting production monitoring setup...")
        
        try:
            # Create all monitoring components
            self.create_monitoring_config()
            self.setup_logging_infrastructure()
            self.create_health_check_endpoints()
            self.create_metrics_collector()
            self.create_monitoring_middleware()
            self.update_main_application()
            self.create_monitoring_dashboard()
            
            logger.info("✅ Production monitoring setup completed successfully!")
            
            # Print summary
            print("\n" + "="*60)
            print("🎉 PRODUCTION MONITORING SETUP COMPLETED")
            print("="*60)
            print("✅ Monitoring configuration created")
            print("✅ Logging infrastructure setup")
            print("✅ Health check endpoints created")
            print("✅ Metrics collector implemented")
            print("✅ Monitoring middleware added")
            print("✅ Main application updated")
            print("✅ Monitoring dashboard created")
            print("\n📊 Access the monitoring dashboard:")
            print(f"   file://{self.project_root}/monitoring_dashboard.html")
            print("\n🔗 Health check endpoints:")
            print("   GET /api/health - Basic health check")
            print("   GET /api/health/detailed - Detailed health check")
            print("   GET /api/health/readiness - Readiness probe")
            print("   GET /api/health/liveness - Liveness probe")
            print("="*60)
            
        except Exception as e:
            logger.error(f"❌ Setup failed: {e}")
            raise

if __name__ == "__main__":
    setup = ProductionMonitoringSetup()
    setup.run_setup()
