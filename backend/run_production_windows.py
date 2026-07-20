#!/usr/bin/env python3
"""
Windows-compatible production server for RPM Platform
Uses uvicorn directly since gunicorn has issues on Windows
"""

import os
import sys
import subprocess

def main():
    """Start production server with uvicorn on Windows"""
    
    # Environment setup
    os.environ.setdefault('PYTHONPATH', os.path.dirname(os.path.abspath(__file__)))
    
    # Uvicorn production configuration for Windows
    uvicorn_cmd = [
        'uvicorn',
        'app.main:app',
        '--host', '0.0.0.0',
        '--port', '8000',
        '--workers', '1',  # Windows only supports single worker
        '--loop', 'asyncio',
        '--http', 'httptools',
        '--ws', 'websockets',
        '--lifespan', 'on',
        '--access-log',
        '--log-level', 'info'
    ]
    
    print("🚀 Starting RPM Platform Production Server (Windows)...")
    print(f"📍 Bind: 0.0.0.0:8000")
    print(f"👥 Workers: 1 (Windows limitation)")
    print(f"🔧 Server: uvicorn")
    
    try:
        # Start uvicorn
        subprocess.run(uvicorn_cmd, check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to start server: {e}")
        sys.exit(1)
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
        sys.exit(0)

if __name__ == '__main__':
    main()
