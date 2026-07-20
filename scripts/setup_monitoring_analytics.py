#!/usr/bin/env python3
"""
Monitoring and Analytics Setup Script
Sets up comprehensive monitoring and analytics for RPM Platform
"""
import os
import sys
import json
import time
import requests
from datetime import datetime, timedelta
from typing import Dict, Any, List

class MonitoringSetup:
    """Set up monitoring and analytics"""
    
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.setup_results = []
        self.start_time = datetime.now()
    
    def log_setup(self, component: str, success: bool, details: str = ""):
        """Log setup result"""
        result = {
            'component': component,
            'success': success,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.setup_results.append(result)
        
        status = "✅ SETUP" if success else "❌ FAILED"
        print(f"{status} {component}")
        if details:
            print(f"   {details}")
    
    def setup_performance_monitoring(self) -> bool:
        """Set up performance monitoring"""
        try:
            # Create performance monitoring configuration
            config = {
                "enabled": True,
                "metrics": [
                    "response_time",
                    "request_rate",
                    "error_rate",
                    "memory_usage",
                    "cpu_usage"
                ],
                "alert_thresholds": {
                    "response_time_ms": 1000,
                    "error_rate_percent": 5,
                    "memory_usage_percent": 80,
                    "cpu_usage_percent": 75
                },
                "retention_days": 30
            }
            
            response = requests.post(
                f"{self.base_url}/api/monitoring/performance/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Performance monitoring: {'✅' if success else '❌'}"
            
            self.log_setup("Performance Monitoring", success, details)
            return success
            
        except Exception as e:
            self.log_setup("Performance Monitoring", False, str(e))
            return False
    
    def setup_security_monitoring(self) -> bool:
        """Set up security monitoring"""
        try:
            # Create security monitoring configuration
            config = {
                "enabled": True,
                "security_events": [
                    "failed_login",
                    "blocked_request",
                    "suspicious_activity",
                    "sql_injection_attempt",
                    "xss_attempt"
                ],
                "alert_thresholds": {
                    "failed_login_rate": 10,  # per minute
                    "blocked_request_rate": 5,
                    "suspicious_activity_rate": 3
                },
                "retention_days": 90,
                "notification_channels": ["email", "webhook"]
            }
            
            response = requests.post(
                f"{self.base_url}/api/monitoring/security/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Security monitoring: {'✅' if success else '❌'}"
            
            self.log_setup("Security Monitoring", success, details)
            return success
            
        except Exception as e:
            self.log_setup("Security Monitoring", False, str(e))
            return False
    
    def setup_user_analytics(self) -> bool:
        """Set up user analytics"""
        try:
            # Create user analytics configuration
            config = {
                "enabled": True,
                "tracking_events": [
                    "user_login",
                    "user_logout",
                    "page_view",
                    "feature_usage",
                    "error_occurred"
                ],
                "aggregation_intervals": ["hourly", "daily", "weekly"],
                "retention_days": 365,
                "privacy_settings": {
                    "anonymize_ip": True,
                    "hash_user_ids": True,
                    "retention_policy": "gdpr_compliant"
                }
            }
            
            response = requests.post(
                f"{self.base_url}/api/analytics/user/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"User analytics: {'✅' if success else '❌'}"
            
            self.log_setup("User Analytics", success, details)
            return success
            
        except Exception as e:
            self.log_setup("User Analytics", False, str(e))
            return False
    
    def setup_api_analytics(self) -> bool:
        """Set up API analytics"""
        try:
            # Create API analytics configuration
            config = {
                "enabled": True,
                "endpoints": [
                    "/api/auth/login",
                    "/api/dashboard/stats",
                    "/api/patients",
                    "/api/vitals",
                    "/api/alerts"
                ],
                "metrics": [
                    "request_count",
                    "response_time",
                    "status_codes",
                    "error_rates"
                ],
                "aggregation_intervals": ["minute", "hour", "day"],
                "retention_days": 90
            }
            
            response = requests.post(
                f"{self.base_url}/api/analytics/api/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"API analytics: {'✅' if success else '❌'}"
            
            self.log_setup("API Analytics", success, details)
            return success
            
        except Exception as e:
            self.log_setup("API Analytics", False, str(e))
            return False
    
    def setup_health_checks(self) -> bool:
        """Set up health checks"""
        try:
            # Create health check configuration
            config = {
                "enabled": True,
                "checks": [
                    {
                        "name": "database",
                        "url": "/health/database",
                        "interval_seconds": 30,
                        "timeout_seconds": 5
                    },
                    {
                        "name": "firebase",
                        "url": "/health/firebase",
                        "interval_seconds": 60,
                        "timeout_seconds": 10
                    },
                    {
                        "name": "supabase",
                        "url": "/health/supabase",
                        "interval_seconds": 60,
                        "timeout_seconds": 10
                    },
                    {
                        "name": "external_apis",
                        "url": "/health/external",
                        "interval_seconds": 300,
                        "timeout_seconds": 15
                    }
                ],
                "alerting": {
                    "failure_threshold": 3,
                    "notification_channels": ["email", "slack"]
                }
            }
            
            response = requests.post(
                f"{self.base_url}/api/monitoring/health/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Health checks: {'✅' if success else '❌'}"
            
            self.log_setup("Health Checks", success, details)
            return success
            
        except Exception as e:
            self.log_setup("Health Checks", False, str(e))
            return False
    
    def setup_error_tracking(self) -> bool:
        """Set up error tracking"""
        try:
            # Create error tracking configuration
            config = {
                "enabled": True,
                "error_types": [
                    "application_error",
                    "database_error",
                    "network_error",
                    "authentication_error",
                    "validation_error"
                ],
                "stack_trace_collection": True,
                "user_context_collection": True,
                "retention_days": 90,
                "alerting": {
                    "critical_errors": True,
                    "error_rate_threshold": 5.0,
                    "notification_channels": ["email", "slack"]
                }
            }
            
            response = requests.post(
                f"{self.base_url}/api/monitoring/errors/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Error tracking: {'✅' if success else '❌'}"
            
            self.log_setup("Error Tracking", success, details)
            return success
            
        except Exception as e:
            self.log_setup("Error Tracking", False, str(e))
            return False
    
    def setup_alerting_system(self) -> bool:
        """Set up alerting system"""
        try:
            # Create alerting configuration
            config = {
                "enabled": True,
                "channels": [
                    {
                        "name": "email",
                        "type": "email",
                        "config": {
                            "smtp_server": "smtp.gmail.com",
                            "smtp_port": 587,
                            "recipients": ["admin@medipulse.dev"]
                        }
                    },
                    {
                        "name": "slack",
                        "type": "webhook",
                        "config": {
                            "webhook_url": "https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK"
                        }
                    }
                ],
                "rules": [
                    {
                        "name": "high_error_rate",
                        "condition": "error_rate > 5",
                        "severity": "warning",
                        "channels": ["email", "slack"]
                    },
                    {
                        "name": "service_down",
                        "condition": "health_check_failed",
                        "severity": "critical",
                        "channels": ["email", "slack"]
                    }
                ]
            }
            
            response = requests.post(
                f"{self.base_url}/api/monitoring/alerts/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Alerting system: {'✅' if success else '❌'}"
            
            self.log_setup("Alerting System", success, details)
            return success
            
        except Exception as e:
            self.log_setup("Alerting System", False, str(e))
            return False
    
    def setup_dashboard_metrics(self) -> bool:
        """Set up dashboard metrics"""
        try:
            # Create dashboard metrics configuration
            config = {
                "enabled": True,
                "dashboards": [
                    {
                        "name": "system_overview",
                        "widgets": [
                            {"type": "metric", "name": "active_users"},
                            {"type": "chart", "name": "request_rate"},
                            {"type": "gauge", "name": "cpu_usage"},
                            {"type": "alert", "name": "active_alerts"}
                        ]
                    },
                    {
                        "name": "application_health",
                        "widgets": [
                            {"type": "status", "name": "service_health"},
                            {"type": "chart", "name": "response_time"},
                            {"type": "chart", "name": "error_rate"},
                            {"type": "table", "name": "recent_errors"}
                        ]
                    }
                ],
                "refresh_interval_seconds": 30,
                "data_retention_days": 30
            }
            
            response = requests.post(
                f"{self.base_url}/api/monitoring/dashboard/setup",
                json=config,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Dashboard metrics: {'✅' if success else '❌'}"
            
            self.log_setup("Dashboard Metrics", success, details)
            return success
            
        except Exception as e:
            self.log_setup("Dashboard Metrics", False, str(e))
            return False
    
    def run_all_setup(self) -> Dict[str, Any]:
        """Run all monitoring and analytics setup"""
        print(f"📊 Monitoring and Analytics Setup")
        print(f"🎯 Target: {self.base_url}")
        print(f"⏰ Started: {self.start_time.strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 50)
        
        # Run all setup tasks
        setup_tasks = [
            self.setup_performance_monitoring,
            self.setup_security_monitoring,
            self.setup_user_analytics,
            self.setup_api_analytics,
            self.setup_health_checks,
            self.setup_error_tracking,
            self.setup_alerting_system,
            self.setup_dashboard_metrics
        ]
        
        completed = 0
        for task in setup_tasks:
            if task():
                completed += 1
        
        # Calculate results
        total_tasks = len(setup_tasks)
        completion_rate = (completed / total_tasks) * 100
        end_time = datetime.now()
        duration = (end_time - self.start_time).total_seconds()
        
        # Generate report
        report = {
            'total_tasks': total_tasks,
            'completed': completed,
            'failed': total_tasks - completed,
            'completion_rate': completion_rate,
            'duration': duration,
            'start_time': self.start_time.isoformat(),
            'end_time': end_time.isoformat(),
            'results': self.setup_results
        }
        
        # Print summary
        print("=" * 50)
        print(f"📊 Setup Results Summary")
        print(f"✅ Completed: {completed}/{total_tasks} ({completion_rate:.1f}%)")
        print(f"❌ Failed: {total_tasks - completed}/{total_tasks} ({100-completion_rate:.1f}%)")
        print(f"⏱️ Duration: {duration:.1f} seconds")
        print(f"🎯 Overall: {'READY' if completion_rate >= 75 else 'NEEDS ATTENTION'}")
        
        return report
    
    def save_report(self, report: Dict[str, Any], filename: str = None):
        """Save setup report to file"""
        if filename is None:
            filename = f"monitoring_setup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        with open(filename, 'w') as f:
            json.dump(report, f, indent=2)
        
        print(f"📄 Report saved to: {filename}")

def main():
    """Main function"""
    if len(sys.argv) < 2:
        print("Usage: python setup_monitoring_analytics.py <base_url>")
        print("Example: python setup_monitoring_analytics.py https://yourdomain.com")
        return False
    
    base_url = sys.argv[1]
    
    setup = MonitoringSetup(base_url)
    report = setup.run_all_setup()
    
    # Save report
    setup.save_report(report)
    
    # Return success if 75% or more tasks completed
    return report['completion_rate'] >= 75

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
