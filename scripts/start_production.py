#!/usr/bin/env python3
"""
Production Startup Script for RPM Platform
Starts all services with monitoring and logging
"""
import os
import sys
import time
import signal
import subprocess
from pathlib import Path

class ProductionManager:
    """Manage production services"""
    
    def __init__(self):
        self.processes = {}
        self.running = True
        self.setup_signal_handlers()
    
    def setup_signal_handlers(self):
        """Setup signal handlers for graceful shutdown"""
        def signal_handler(signum, frame):
            print(f"\n🛑 Received signal {signum}, shutting down gracefully...")
            self.running = False
            self.stop_all_services()
            sys.exit(0)
        
        signal.signal(signal.SIGINT, signal_handler)
        signal.signal(signal.SIGTERM, signal_handler)
    
    def start_backend(self):
        """Start backend server"""
        print("🚀 Starting backend server...")
        
        # Set production environment
        env = os.environ.copy()
        env['APP_ENV'] = 'production'
        
        try:
            process = subprocess.Popen(
                [sys.executable, '-m', 'app.main'],
                cwd='backend',
                env=env,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            self.processes['backend'] = process
            print("✅ Backend server started")
            return True
        except Exception as e:
            print(f"❌ Failed to start backend: {e}")
            return False
    
    def start_frontend(self):
        """Start frontend server"""
        print("🌐 Starting frontend server...")
        
        try:
            # Check if frontend is built
            if not Path('frontend/dist').exists():
                print("🏗️ Building frontend for production...")
                build_result = subprocess.run(
                    ['npm', 'run', 'build'],
                    cwd='frontend',
                    capture_output=True,
                    text=True
                )
                if build_result.returncode != 0:
                    print(f"❌ Frontend build failed: {build_result.stderr}")
                    return False
                print("✅ Frontend built successfully")
            
            # Start production server (using serve or similar)
            process = subprocess.Popen(
                ['npx', 'serve', '-s', 'frontend/dist', '-l', '3000'],
                cwd='frontend',
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            self.processes['frontend'] = process
            print("✅ Frontend server started on port 3000")
            return True
        except Exception as e:
            print(f"❌ Failed to start frontend: {e}")
            return False
    
    def monitor_services(self):
        """Monitor running services"""
        print("📊 Monitoring services...")
        
        while self.running:
            try:
                # Check backend health
                import requests
                try:
                    response = requests.get('http://localhost:8000/health', timeout=5)
                    if response.status_code == 200:
                        print("✅ Backend: Healthy")
                    else:
                        print("⚠️ Backend: Unhealthy")
                except:
                    print("❌ Backend: Not responding")
                
                # Check frontend
                try:
                    response = requests.get('http://localhost:3000', timeout=5)
                    if response.status_code == 200:
                        print("✅ Frontend: Healthy")
                    else:
                        print("⚠️ Frontend: Unhealthy")
                except:
                    print("❌ Frontend: Not responding")
                
                # Wait before next check
                time.sleep(30)
                
            except KeyboardInterrupt:
                break
            except Exception as e:
                print(f"❌ Monitoring error: {e}")
                time.sleep(5)
    
    def stop_all_services(self):
        """Stop all running services"""
        print("🛑 Stopping all services...")
        
        for name, process in self.processes.items():
            if process and process.poll() is None:
                print(f"Stopping {name}...")
                process.terminate()
                try:
                    process.wait(timeout=10)
                    print(f"✅ {name} stopped")
                except subprocess.TimeoutExpired:
                    print(f"⚠️ Force killing {name}...")
                    process.kill()
        
        self.processes.clear()
    
    def show_status(self):
        """Show current service status"""
        print("\n📊 Service Status:")
        print("=" * 30)
        
        for name, process in self.processes.items():
            if process:
                if process.poll() is None:
                    print(f"✅ {name}: Running (PID: {process.pid})")
                else:
                    print(f"❌ {name}: Stopped (Exit code: {process.returncode})")
            else:
                print(f"⚪ {name}: Not started")
    
    def run(self):
        """Run production services"""
        print("🚀 RPM Platform Production Manager")
        print("=" * 50)
        
        # Check prerequisites
        if not Path('backend/env').exists():
            print("❌ Backend environment file not found!")
            return False
        
        if not Path('frontend/.env.local').exists():
            print("❌ Frontend environment file not found!")
            return False
        
        # Start services
        if not self.start_backend():
            return False
        
        if not self.start_frontend():
            self.stop_all_services()
            return False
        
        print("\n🎉 All services started successfully!")
        print("📊 Monitoring services (Ctrl+C to stop)...")
        
        # Show initial status
        time.sleep(3)
        self.show_status()
        
        # Monitor services
        self.monitor_services()
        
        return True

def main():
    """Main function"""
    manager = ProductionManager()
    
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == 'status':
            manager.show_status()
        elif command == 'stop':
            manager.stop_all_services()
        elif command == 'start':
            manager.run()
        else:
            print("Usage: python start_production.py [start|status|stop]")
            print("  start  - Start all services (default)")
            print("  status - Show service status")
            print("  stop   - Stop all services")
    else:
        manager.run()

if __name__ == "__main__":
    main()
