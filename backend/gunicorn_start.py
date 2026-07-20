#!/usr/bin/env python3
"""
Production server startup script for RPM Platform
Uses Gunicorn with Uvicorn workers for optimal performance
"""

import os
import sys
import subprocess

def main():
    """Start production server with Gunicorn"""
    
    # Environment setup
    os.environ.setdefault('PYTHONPATH', os.path.dirname(os.path.abspath(__file__)))
    
    # Gunicorn configuration
    gunicorn_cmd = [
        'gunicorn',
        '-w', '4',  # Number of worker processes
        '-k', 'uvicorn.workers.UvicornWorker',  # Worker class
        '--bind', '0.0.0.0:8000',  # Bind address
        '--access-logfile', '-',  # Access logs to stdout
        '--error-logfile', '-',   # Error logs to stdout
        '--log-level', 'info',     # Log level
        '--timeout', '120',        # Worker timeout
        '--keep-alive', '2',       # Keep alive timeout
        '--max-requests', '1000',  # Max requests per worker
        '--max-requests-jitter', '100',  # Jitter for max requests
        'app.main:app'  # Application module
    ]
    
    print("🚀 Starting RPM Platform Production Server...")
    print(f"📍 Bind: 0.0.0.0:8000")
    print(f"👥 Workers: 4")
    print(f"🔧 Worker Class: uvicorn.workers.UvicornWorker")
    
    try:
        # Start Gunicorn
        subprocess.run(gunicorn_cmd, check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to start server: {e}")
        sys.exit(1)
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
        sys.exit(0)

if __name__ == '__main__':
    main()
