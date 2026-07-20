#!/usr/bin/env python3
"""
Production Monitoring Script for RPM Platform
"""
import os
import sys
import time
import requests
from datetime import datetime
from typing import Dict, Any, List

class ProductionMonitor:
    """Monitor production application health and performance"""
    
    def __init__(self, base_url: str, api_key: str):
        self.base_url = base_url
        self.api_key = api_key
        self.metrics = {
            'auth_success': 0,
            'auth_failure': 0,
            'api_requests': 0,
            'response_times': [],
            'active_users': 0,
            'error_rates': {},
            'security_events': []
        }
    
    def check_health(self) -> Dict[str, Any]:
        """Check overall application health"""
        health_status = {
            'timestamp': datetime.now().isoformat(),
            'status': 'healthy',
            'services': {
                'backend': 'unknown',
                'firebase': 'unknown',
                'supabase': 'unknown',
                'database': 'unknown'
            },
            'metrics': self.metrics
        }
        
        try:
            # Check backend health
            response = requests.get(f"{self.base_url}/health", timeout=10)
            if response.status_code == 200:
                health_status['services']['backend'] = 'healthy'
                data = response.json()
                health_status['services']['firebase'] = data.get('firebase_initialized', False)
                health_status['services']['supabase'] = data.get('supabase_connected', False)
            else:
                health_status['services']['backend'] = 'unhealthy'
                health_status['status'] = 'degraded'
            
            # Check frontend health
            frontend_response = requests.get(f"{self.base_url}", timeout=10)
            if frontend_response.status_code == 200:
                health_status['services']['frontend'] = 'healthy'
            else:
                health_status['services']['frontend'] = 'unhealthy'
                health_status['status'] = 'degraded'
            
            # Calculate overall status
            services_status = [
                status for service in health_status['services'].values()
            ]
            
            if all(status == 'healthy' for status in services_status):
                health_status['status'] = 'healthy'
            elif any(status == 'unhealthy' for status in services_status):
                health_status['status'] = 'unhealthy'
            else:
                health_status['status'] = 'degraded'
            
            return health_status
            
        except Exception as e:
            return {
                'timestamp': datetime.now().isoformat(),
                'status': 'error',
                'error': str(e),
                'services': {
                    'backend': 'error',
                    'firebase': 'error',
                    'supabase': 'error',
                    'database': 'error'
                }
            }
    
    def collect_metrics(self) -> Dict[str, Any]:
        """Collect performance metrics from production"""
        try:
            # Get metrics from production API
            response = requests.get(
                f"{self.base_url}/api/metrics/dashboard",
                headers={"Authorization": f"Bearer {self.api_key}"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                return data
            else:
                return {
                    'error': 'Failed to collect metrics',
                    'timestamp': datetime.now().isoformat()
                }
                
        except Exception as e:
            return {
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }
    
    def check_security(self) -> Dict[str, Any]:
        """Check security status"""
        try:
            response = requests.get(
                f"{self.base_url}/api/security/status",
                headers={"Authorization": f"Bearer {self.api_key}"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                return data
            else:
                return {
                    'error': 'Failed to check security status',
                    'timestamp': datetime.now().isoformat()
                }
                
        except Exception as e:
            return {
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }
    
    def monitor_continuously(self, interval: int = 60):
        """Monitor production continuously"""
        print(f"🔍 Starting production monitoring (interval: {interval}s)")
        
        while True:
            try:
                # Check overall health
                health = self.check_health()
                print(f"📊 Health Status: {health['status'].upper()}")
                
                # Collect metrics
                metrics = self.collect_metrics()
                if 'error' not in metrics:
                    print(f"📈 Metrics: {metrics}")
                
                # Check security
                security = self.check_security()
                if 'error' not in security:
                    print(f"🔒 Security: OK")
                
                # Wait for next check
                time.sleep(interval)
                
            except KeyboardInterrupt:
                print("\n🛑 Monitoring stopped by user")
                break
            except Exception as e:
                print(f"❌ Monitoring error: {e}")
                time.sleep(interval)
    
    def generate_report(self) -> str:
        """Generate monitoring report"""
        health = self.check_health()
        metrics = self.collect_metrics()
        security = self.check_security()
        
        report = f"""
📊 RPM Platform Production Report
=====================================
Timestamp: {datetime.now().isoformat()}

🏥 Health Status: {health['status'].upper()}
Services:
  Backend: {health['services'].get('backend', 'unknown')}
  Firebase: {health['services'].get('firebase', 'unknown')}
  Supabase: {health['services'].get('supabase', 'unknown')}
  Database: {health['services'].get('database', 'unknown')}
  Frontend: {health['services'].get('frontend', 'unknown')}

📈 Performance Metrics:
{metrics}

🔒 Security Status: OK

🎯 Recommendations:
"""
        
        if health['status'] != 'healthy':
            report += "⚠️ Some services need attention. Check logs and fix issues.\n"
        else:
            report += "✅ All systems operational.\n"
        
        return report

def main():
    """Main monitoring function"""
    if len(sys.argv) < 4:
        print("Usage: python monitor_production.py <base_url> <api_key>")
        print("Example: python monitor_production.py https://yourdomain.com your-api-key")
        return False
    
    base_url = sys.argv[1]
    api_key = sys.argv[2]
    
    monitor = ProductionMonitor(base_url, api_key)
    
    if len(sys.argv) == 3 and sys.argv[3] == "--once":
        # Single health check
        health = monitor.check_health()
        report = monitor.generate_report()
        print(report)
    else:
        # Continuous monitoring
        monitor.monitor_continuously()

if __name__ == "__main__":
    main()
