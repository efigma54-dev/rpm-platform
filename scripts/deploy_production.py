#!/usr/bin/env python3
"""
Production Deployment Script for RPM Platform
Automates deployment process with proper validation
"""
import os
import subprocess
import sys
from pathlib import Path

def run_command(command, cwd=None):
    """Run command and return result"""
    try:
        result = subprocess.run(command, shell=True, cwd=cwd, 
                              capture_output=True, text=True)
        return result.returncode == 0, result.stdout, result.stderr
    except Exception as e:
        return False, "", str(e)

def check_prerequisites():
    """Check deployment prerequisites"""
    print("🔍 Checking deployment prerequisites...")
    
    checks = [
        ("backend/env", "Backend environment file"),
        ("frontend/.env.local", "Frontend environment file"),
        ("node_modules", "Frontend dependencies"),
    ]
    
    all_good = True
    for path, name in checks:
        if Path(path).exists():
            print(f"✅ {name}: Found")
        else:
            print(f"❌ {name}: Missing")
            all_good = False
    
    return all_good

def validate_environment():
    """Validate environment configuration"""
    print("\n🔧 Validating environment configuration...")
    
    # Check backend environment
    backend_env_path = Path("backend/env")
    if backend_env_path.exists():
        with open(backend_env_path, 'r') as f:
            env_content = f.read()
        
        required_vars = [
            'FIREBASE_PROJECT_ID',
            'FIREBASE_PRIVATE_KEY',
            'FIREBASE_CLIENT_EMAIL',
            'FIREBASE_GOOGLE_CLIENT_ID',
            'FIREBASE_RECAPTCHA_SITE_KEY'
        ]
        
        all_good = True
        for var in required_vars:
            if f"{var}=" in env_content:
                value = env_content.split(f"{var}=")[1].split('\n')[0]
                if 'your-' in value.lower() or 'Your-' in value:
                    print(f"⚠️  {var}: Using placeholder value")
                    all_good = False
                else:
                    print(f"✅ {var}: Configured")
            else:
                print(f"❌ {var}: Missing")
                all_good = False
        
        return all_good
    
    return False

def build_frontend():
    """Build frontend for production"""
    print("\n🏗️ Building frontend for production...")
    
    success, stdout, stderr = run_command("npm run build", cwd="frontend")
    
    if success:
        print("✅ Frontend build completed successfully")
        return True
    else:
        print(f"❌ Frontend build failed: {stderr}")
        return False

def test_backend():
    """Test backend health"""
    print("\n🧪 Testing backend health...")
    
    # Start backend in background
    print("Starting backend server...")
    success, stdout, stderr = run_command("python -m app.main", cwd="backend")
    
    if not success:
        print(f"❌ Backend startup failed: {stderr}")
        return False
    
    # Test health endpoint
    import time
    time.sleep(3)  # Wait for server to start
    
    try:
        import requests
        response = requests.get('http://localhost:8000/health', timeout=10)
        if response.status_code == 200:
            print("✅ Backend health check passed")
            return True
        else:
            print(f"❌ Backend health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend health check error: {e}")
        return False

def create_deployment_package():
    """Create deployment package"""
    print("\n📦 Creating deployment package...")
    
    import shutil
    import datetime
    
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    package_name = f"rpm-platform-deploy-{timestamp}"
    package_path = Path(package_name)
    
    if package_path.exists():
        shutil.rmtree(package_path)
    
    package_path.mkdir()
    
    # Copy built frontend
    frontend_dist = Path("frontend/dist")
    if frontend_dist.exists():
        shutil.copytree(frontend_dist, package_path / "frontend")
        print("✅ Frontend build copied")
    
    # Copy backend
    backend_path = Path("backend")
    shutil.copytree(backend_path, package_path / "backend", 
                   ignore=shutil.ignore_patterns('__pycache__', '*.pyc', '.git'))
    print("✅ Backend copied")
    
    # Copy deployment scripts
    scripts_path = Path("scripts")
    if scripts_path.exists():
        shutil.copytree(scripts_path, package_path / "scripts")
        print("✅ Scripts copied")
    
    # Copy configuration files
    config_files = ["README.md", "SECURITY.md", "PRODUCTION_SETUP.md"]
    for file in config_files:
        if Path(file).exists():
            shutil.copy2(file, package_path / file)
    
    # Create deployment info
    deploy_info = f"""# RPM Platform Deployment Package
Generated: {datetime.datetime.now().isoformat()}
Version: Production
Components: Frontend + Backend + Firebase Authentication

## Deployment Instructions
1. Copy backend files to server
2. Copy frontend files to web root
3. Install backend dependencies: pip install -r requirements.txt
4. Set environment variables
5. Start backend: python -m app.main
6. Configure web server to serve frontend

## Environment Variables Required
- FIREBASE_PROJECT_ID
- FIREBASE_PRIVATE_KEY
- FIREBASE_CLIENT_EMAIL
- FIREBASE_GOOGLE_CLIENT_ID
- FIREBASE_RECAPTCHA_SITE_KEY
- SUPABASE_URL
- SUPABASE_SERVICE_KEY
"""
    
    with open(package_path / "DEPLOYMENT_INFO.md", 'w') as f:
        f.write(deploy_info)
    
    print(f"✅ Deployment package created: {package_name}")
    return package_name

def main():
    """Main deployment function"""
    print("🚀 RPM Platform Production Deployment")
    print("=" * 50)
    
    # Check prerequisites
    if not check_prerequisites():
        print("\n❌ Prerequisites check failed. Please fix issues and try again.")
        return False
    
    # Validate environment
    if not validate_environment():
        print("\n❌ Environment validation failed. Please configure credentials and try again.")
        return False
    
    # Build frontend
    if not build_frontend():
        print("\n❌ Frontend build failed. Deployment aborted.")
        return False
    
    # Test backend
    if not test_backend():
        print("\n❌ Backend test failed. Deployment aborted.")
        return False
    
    # Create deployment package
    package_name = create_deployment_package()
    
    print("\n🎉 Deployment preparation completed successfully!")
    print(f"\n📦 Package: {package_name}")
    print("\n📋 Next Steps:")
    print("1. Upload package to production server")
    print("2. Extract files to appropriate directories")
    print("3. Set production environment variables")
    print("4. Start backend service")
    print("5. Configure web server (nginx/apache)")
    print("6. Test all functionality")
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
