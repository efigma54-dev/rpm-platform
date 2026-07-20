#!/usr/bin/env python3
"""
Firebase Credentials Setup Script
Helps update backend environment with real Firebase credentials
"""
import os
import json
from pathlib import Path

def setup_firebase_credentials():
    """Interactive setup for Firebase credentials"""
    
    print("🔥 Firebase Credentials Setup for RPM Platform")
    print("=" * 50)
    
    # Get current backend env path
    backend_env_path = Path("backend/env")
    
    if not backend_env_path.exists():
        print("❌ Error: backend/env file not found!")
        print("Please create backend/env file first.")
        return
    
    print("\n📝 Please provide your Firebase credentials:")
    print("(Press Enter to skip optional fields)")
    
    # Collect Firebase credentials
    credentials = {}
    
    # Required fields
    print("\n🔑 Required Firebase Credentials:")
    credentials['FIREBASE_PROJECT_ID'] = input("Firebase Project ID (rpm-platform-a2c6c): ") or "rpm-platform-a2c6c"
    
    private_key_file = input("Path to service account JSON file (or press Enter to paste private key): ")
    
    if private_key_file and Path(private_key_file).exists():
        # Read from JSON file
        try:
            with open(private_key_file, 'r') as f:
                service_account = json.load(f)
                credentials['FIREBASE_PRIVATE_KEY_ID'] = service_account.get('private_key_id', '')
                credentials['FIREBASE_PRIVATE_KEY'] = service_account.get('private_key', '')
                credentials['FIREBASE_CLIENT_EMAIL'] = service_account.get('client_email', '')
                credentials['FIREBASE_CLIENT_ID'] = service_account.get('client_id', '')
                print("✅ Service account JSON loaded successfully!")
        except Exception as e:
            print(f"❌ Error reading service account file: {e}")
            return
    else:
        # Manual input
        print("\n🔐 Manual Firebase Credentials Entry:")
        credentials['FIREBASE_PRIVATE_KEY_ID'] = input("Private Key ID: ") or ""
        
        private_key = input("Private Key (paste full key including BEGIN/END): ")
        if private_key:
            credentials['FIREBASE_PRIVATE_KEY'] = f'"{private_key}"'
        else:
            credentials['FIREBASE_PRIVATE_KEY'] = '"-----BEGIN PRIVATE KEY-----\\nYour-Private-Key-Here\\n-----END PRIVATE KEY-----"'
        
        credentials['FIREBASE_CLIENT_EMAIL'] = input("Client Email: ") or ""
        credentials['FIREBASE_CLIENT_ID'] = input("Client ID: ") or ""
    
    # OAuth credentials
    print("\n🌐 Google OAuth Credentials:")
    credentials['FIREBASE_GOOGLE_CLIENT_ID'] = input("Google Client ID: ") or ""
    credentials['FIREBASE_GOOGLE_CLIENT_SECRET'] = input("Google Client Secret: ") or ""
    
    # reCAPTCHA credentials
    print("\n📱 reCAPTCHA Credentials:")
    credentials['FIREBASE_RECAPTCHA_SITE_KEY'] = input("reCAPTCHA Site Key: ") or ""
    credentials['FIREBASE_RECAPTCHA_SECRET_KEY'] = input("reCAPTCHA Secret Key: ") or ""
    credentials['FIREBASE_PHONE_AUTH_ENABLED'] = "true" if input("Enable Phone Auth (y/n): ").lower() == 'y' else "false"
    
    # Environment settings
    print("\n⚙️ Environment Settings:")
    app_env = input("Environment (development/production): ") or "development"
    credentials['APP_ENV'] = app_env
    
    if app_env == "production":
        allowed_origins = input("Allowed origins (comma-separated): ") or "https://yourdomain.com"
    else:
        allowed_origins = "http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:5176"
    
    credentials['ALLOWED_ORIGINS'] = allowed_origins
    
    # Read existing env file
    try:
        with open(backend_env_path, 'r') as f:
            env_content = f.read()
    except:
        env_content = ""
    
    # Update environment variables
    print("\n🔄 Updating backend/env file...")
    
    for key, value in credentials.items():
        if key in ['FIREBASE_PRIVATE_KEY', 'FIREBASE_GOOGLE_CLIENT_SECRET', 'FIREBASE_RECAPTCHA_SECRET_KEY']:
            # Keep existing values for sensitive fields if not provided
            if value == '""' or not value.strip('"'):
                continue
        
        # Find and replace existing variable
        if f"{key}=" in env_content:
            import re
            pattern = f"^{key}=.*$"
            replacement = f"{key}={value}"
            env_content = re.sub(pattern, replacement, env_content, flags=re.MULTILINE)
        else:
            # Add new variable
            env_content += f"\n{key}={value}"
    
    # Write updated content
    try:
        with open(backend_env_path, 'w') as f:
            f.write(env_content)
        print("✅ backend/env updated successfully!")
    except Exception as e:
        print(f"❌ Error updating backend/env: {e}")
        return
    
    # Update frontend env.local
    print("\n🔄 Updating frontend/.env.local...")
    frontend_env_path = Path("frontend/.env.local")
    
    frontend_credentials = {
        'VITE_FIREBASE_PROJECT_ID': credentials['FIREBASE_PROJECT_ID'],
        'VITE_FIREBASE_GOOGLE_CLIENT_ID': credentials['FIREBASE_GOOGLE_CLIENT_ID'],
        'VITE_FIREBASE_PHONE_AUTH_ENABLED': credentials['FIREBASE_PHONE_AUTH_ENABLED'],
        'VITE_FIREBASE_RECAPTCHA_SITE_KEY': credentials['FIREBASE_RECAPTCHA_SITE_KEY']
    }
    
    try:
        if frontend_env_path.exists():
            with open(frontend_env_path, 'r') as f:
                frontend_content = f.read()
        else:
            frontend_content = ""
        
        for key, value in frontend_credentials.items():
            if f"{key}=" in frontend_content:
                import re
                pattern = f"^{key}=.*$"
                replacement = f"{key}={value}"
                frontend_content = re.sub(pattern, replacement, frontend_content, flags=re.MULTILINE)
            else:
                frontend_content += f"\n{key}={value}"
        
        with open(frontend_env_path, 'w') as f:
            f.write(frontend_content)
        print("✅ frontend/.env.local updated successfully!")
        
    except Exception as e:
        print(f"❌ Error updating frontend/.env.local: {e}")
    
    print("\n🎉 Setup Complete!")
    print("\n📋 Next Steps:")
    print("1. Restart backend server: cd backend && python -m app.main")
    print("2. Restart frontend server: cd frontend && npm run dev")
    print("3. Test authentication at: http://localhost:5174/complete-auth")
    print("4. Check backend health: http://localhost:8000/api/firebase/complete/health")

def validate_credentials():
    """Validate current credentials"""
    print("\n🔍 Validating Current Credentials:")
    
    backend_env_path = Path("backend/env")
    if not backend_env_path.exists():
        print("❌ backend/env file not found!")
        return
    
    with open(backend_env_path, 'r') as f:
        env_content = f.read()
    
    checks = [
        ('FIREBASE_PROJECT_ID', 'Firebase Project ID'),
        ('FIREBASE_PRIVATE_KEY', 'Firebase Private Key'),
        ('FIREBASE_CLIENT_EMAIL', 'Firebase Client Email'),
        ('FIREBASE_GOOGLE_CLIENT_ID', 'Google Client ID'),
        ('FIREBASE_RECAPTCHA_SITE_KEY', 'reCAPTCHA Site Key')
    ]
    
    for var, name in checks:
        if f"{var}=" in env_content:
            value = env_content.split(f"{var}=")[1].split('\n')[0]
            if 'Your-Private-Key-Here' in value or 'your-' in value.lower():
                print(f"⚠️  {name}: Using placeholder value")
            else:
                print(f"✅ {name}: Configured")
        else:
            print(f"❌ {name}: Missing")

if __name__ == "__main__":
    print("Firebase Credentials Setup Script")
    print("1. Setup new credentials")
    print("2. Validate current credentials")
    
    choice = input("\nChoose option (1/2): ")
    
    if choice == "1":
        setup_firebase_credentials()
    elif choice == "2":
        validate_credentials()
    else:
        print("Invalid choice!")
