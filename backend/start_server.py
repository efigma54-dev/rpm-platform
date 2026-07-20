#!/usr/bin/env python3
"""
RPM Platform Backend Server Startup Script
Fixes module import issues and starts the server properly
"""

import sys
import os

# Add current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def main():
    """Start RPM Platform backend server"""
    try:
        from app.main import app
        import uvicorn
        
        # Parse command line arguments for port
        port = 8001
        if len(sys.argv) > 1:
            try:
                port = int(sys.argv[1])
            except ValueError:
                print("❌ Invalid port number. Usage: python start_server.py [port]")
                sys.exit(1)
        
        print("🚀 Starting RPM Platform Backend Server")
        print(f"📍 Server will be available at: http://localhost:{port}")
        print(f"📚 API Documentation: http://localhost:{port}/docs")
        print("🔧 Environment: development")
        
        uvicorn.run(
            app,
            host="0.0.0.0",
            port=port,
            reload=False,  # Disable reload for production-like stability
            log_level="info"
        )
        
    except ImportError as e:
        print(f"❌ Import Error: {e}")
        print("🔧 Make sure you're in the backend directory")
        print("📦 Install dependencies: pip install -r requirements.txt")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Server Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
