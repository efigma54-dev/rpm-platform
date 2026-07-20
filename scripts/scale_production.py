#!/usr/bin/env python3
"""
Production Scaling Script for RPM Platform
"""
import os
import sys
import time
import requests
from datetime import datetime
from typing import Dict, Any, List

class ProductionScaler:
    """Scale production application based on load"""
    
    def __init__(self, base_url: str, api_key: str):
        self.base_url = base_url
        self.api_key = api_key
        self.current_replicas = 1
        self.target_replicas = 1
        self.scaling_history = []
    
    def get_current_metrics(self) -> Dict[str, Any]:
        """Get current performance metrics"""
        try:
            response = requests.get(
                f"{self.base_url}/api/metrics/current",
                headers={"Authorization": f"Bearer {self.api_key}"},
                timeout=10
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                return {
                    'error': 'Failed to get metrics',
                    'timestamp': datetime.now().isoformat()
                }
                
        except Exception as e:
            return {
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }
    
    def analyze_load(self, metrics: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze current load and determine scaling needs"""
        current_load = metrics.get('current_load', 0)
        cpu_usage = metrics.get('cpu_usage', 0)
        memory_usage = metrics.get('memory_usage', 0)
        active_users = metrics.get('active_users', 0)
        response_time = metrics.get('average_response_time', 0)
        
        # Scaling thresholds
        scale_up_conditions = {
            'high_load': current_load > 0.8,
            'high_cpu': cpu_usage > 80,
            'high_memory': memory_usage > 85,
            'slow_response': response_time > 2000,
            'many_users': active_users > 1000
        }
        
        scale_down_conditions = {
            'low_load': current_load < 0.3,
            'low_cpu': cpu_usage < 30,
            'low_memory': memory_usage < 40,
            'fast_response': response_time < 500,
            'few_users': active_users < 100
        }
        
        # Determine scaling action
        action = 'none'
        reason = 'System running optimally'
        
        if any(scale_up_conditions.values()):
            action = 'scale_up'
            reasons = [k for k, v in scale_up_conditions.items() if v]
            reason = f"Scale up: {', '.join(reasons)}"
        elif any(scale_down_conditions.values()):
            action = 'scale_down'
            reasons = [k for k, v in scale_down_conditions.items() if v]
            reason = f"Scale down: {', '.join(reasons)}"
        
        return {
            'action': action,
            'reason': reason,
            'current_replicas': self.current_replicas,
            'recommended_replicas': self.calculate_replicas(action),
            'metrics': metrics,
            'timestamp': datetime.now().isoformat()
        }
    
    def calculate_replicas(self, action: str) -> int:
        """Calculate recommended number of replicas"""
        if action == 'scale_up':
            return min(self.current_replicas * 2, 10)  # Max 10 replicas
        elif action == 'scale_down':
            return max(self.current_replicas // 2, 1)  # Min 1 replica
        else:
            return self.current_replicas
    
    def execute_scaling(self, target_replicas: int) -> Dict[str, Any]:
        """Execute scaling action"""
        try:
            response = requests.post(
                f"{self.base_url}/api/scaling/execute",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "target_replicas": target_replicas,
                    "reason": "Automated scaling based on load"
                },
                timeout=30
            )
            
            if response.status_code == 200:
                self.current_replicas = target_replicas
                return {
                    'success': True,
                    'message': f"Scaled to {target_replicas} replicas",
                    'timestamp': datetime.now().isoformat()
                }
            else:
                return {
                    'success': False,
                    'error': 'Failed to execute scaling',
                    'timestamp': datetime.now().isoformat()
                }
                
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }
    
    def monitor_scaling(self, interval: int = 300):
        """Monitor and auto-scale based on load"""
        print(f"🚀 Starting production scaling (interval: {interval}s)")
        
        while True:
            try:
                # Get current metrics
                metrics = self.get_current_metrics()
                if 'error' in metrics:
                    print(f"❌ Failed to get metrics: {metrics['error']}")
                    time.sleep(interval)
                    continue
                
                # Analyze load and determine action
                analysis = self.analyze_load(metrics)
                print(f"📊 Load Analysis: {analysis['action']} - {analysis['reason']}")
                
                # Execute scaling if needed
                if analysis['action'] != 'none':
                    target_replicas = analysis['recommended_replicas']
                    scaling_result = self.execute_scaling(target_replicas)
                    
                    if scaling_result['success']:
                        print(f"✅ {scaling_result['message']}")
                        self.scaling_history.append({
                            'timestamp': datetime.now().isoformat(),
                            'action': analysis['action'],
                            'from_replicas': self.current_replicas,
                            'to_replicas': target_replicas,
                            'reason': analysis['reason']
                        })
                    else:
                        print(f"❌ Scaling failed: {scaling_result['error']}")
                else:
                    print("📈 System running optimally - no scaling needed")
                
                time.sleep(interval)
                
            except KeyboardInterrupt:
                print("\n🛑 Scaling stopped by user")
                break
            except Exception as e:
                print(f"❌ Scaling error: {e}")
                time.sleep(interval)
    
    def get_scaling_history(self) -> List[Dict[str, Any]]:
        """Get scaling history"""
        return self.scaling_history
    
    def generate_report(self) -> str:
        """Generate scaling report"""
        report = f"""
🚀 RPM Platform Scaling Report
=====================================
Timestamp: {datetime.now().isoformat()}

Current Status:
  Replicas: {self.current_replicas}
  Target Replicas: {self.target_replicas}
  Scaling History: {len(self.scaling_history)} events

Recent Scaling Events:
"""
        
        for event in self.scaling_history[-10:]:
            report += f"""
  {event['timestamp']}: {event['action'].upper()}
    From: {event['from_replicas']} → To: {event['to_replicas']}
    Reason: {event['reason']}
"""
        
        return report

def main():
    """Main scaling function"""
    if len(sys.argv) < 3:
        print("Usage: python scale_production.py <base_url> <api_key> [action]")
        print("Actions:")
        print("  monitor  - Monitor and auto-scale continuously")
        print("  scale    - Scale once based on current load")
        print("  status   - Show current scaling status")
        print("  history  - Show scaling history")
        print("  report   - Generate scaling report")
        return False
    
    base_url = sys.argv[1]
    api_key = sys.argv[2]
    action = sys.argv[3] if len(sys.argv) > 3 else 'monitor'
    
    scaler = ProductionScaler(base_url, api_key)
    
    if action == 'monitor':
        scaler.monitor_scaling()
    elif action == 'scale':
        metrics = scaler.get_current_metrics()
        if 'error' in metrics:
            print(f"❌ Failed to get metrics: {metrics['error']}")
            return False
        
        analysis = scaler.analyze_load(metrics)
        target_replicas = analysis['recommended_replicas']
        result = scaler.execute_scaling(target_replicas)
        
        if result['success']:
            print(f"✅ {result['message']}")
        else:
            print(f"❌ Scaling failed: {result['error']}")
    elif action == 'status':
        metrics = scaler.get_current_metrics()
        if 'error' in metrics:
            print(f"❌ Failed to get metrics: {metrics['error']}")
            return False
        
        analysis = scaler.analyze_load(metrics)
        print(f"📊 Current Status:")
        print(f"  Replicas: {scaler.current_replicas}")
        print(f"  Action: {analysis['action']}")
        print(f"  Reason: {analysis['reason']}")
        print(f"  Recommended: {analysis['recommended_replicas']}")
    elif action == 'history':
        history = scaler.get_scaling_history()
        print(f"📈 Scaling History ({len(history)} events):")
        for event in history[-10:]:
            print(f"  {event['timestamp']}: {event['action'].upper()} ({event['from_replicas']} → {event['to_replicas']})")
    elif action == 'report':
        report = scaler.generate_report()
        print(report)
    else:
        print(f"Unknown action: {action}")
        return False

if __name__ == "__main__":
    main()
