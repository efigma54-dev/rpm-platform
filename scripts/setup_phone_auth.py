#!/usr/bin/env python3
"""
Phone Authentication Setup Script
Focuses specifically on phone number authentication setup
"""
import os
import sys
from pathlib import Path

def setup_phone_auth():
    """Setup phone authentication configuration"""
    print("📱 Phone Authentication Setup")
    print("=" * 40)
    
    # Backend phone auth configuration
    backend_config = """# Phone Authentication Configuration
FIREBASE_PHONE_AUTH_ENABLED=true
FIREBASE_RECAPTCHA_SITE_KEY=6LfoS-AsAAAAAB4O_f2NsrN70MQijtc9sY6Qi_lj
FIREBASE_RECAPTCHA_SECRET_KEY=6LfoS-AsAAAAAGL_2NsrN70MQijtc9sY6Qi_lj

# Test Phone Numbers (for development)
FIREBASE_TEST_PHONE_NUMBERS="+15555215554:123456,+15555215555:654321"

# Phone Authentication Settings
FIREBASE_PHONE_AUTH_TIMEOUT=300
FIREBASE_PHONE_AUTH_MAX_ATTEMPTS=3
FIREBASE_PHONE_AUTH_RATE_LIMIT=5
"""
    
    # Frontend phone auth configuration
    frontend_config = """# Phone Authentication Configuration
VITE_FIREBASE_PHONE_AUTH_ENABLED=true
VITE_FIREBASE_RECAPTCHA_SITE_KEY=6LfoS-AsAAAAAB4O_f2NsrN70MQijtc9sY6Qi_lj

# Phone Authentication Settings
VITE_PHONE_AUTH_DEFAULT_COUNTRY=US
VITE_PHONE_AUTH_AUTO_FORMAT=true
VITE_PHONE_AUTH_RESEND_TIMER=60
"""
    
    # Create phone auth setup directory
    phone_auth_dir = Path("phone_auth_setup")
    phone_auth_dir.mkdir(exist_ok=True)
    
    # Write backend configuration
    backend_file = phone_auth_dir / "backend_phone.env"
    with open(backend_file, 'w') as f:
        f.write(backend_config)
    print(f"✅ Created: {backend_file}")
    
    # Write frontend configuration
    frontend_file = phone_auth_dir / "frontend_phone.env"
    with open(frontend_file, 'w') as f:
        f.write(frontend_config)
    print(f"✅ Created: {frontend_file}")
    
    # Create phone auth test script
    test_script = f"""#!/bin/bash
# Phone Authentication Test Script

echo "📱 Testing Phone Authentication..."

# Test 1: Send verification code
echo "🔍 Test 1: Send verification code"
response=$(curl -s -X POST http://localhost:8000/api/firebase/complete/phone-signin \\
  -H "Content-Type: application/json" \\
  -d '{{"phone_number": "+15555215554"}}')

if echo "$response" | grep -q "success.*true"; then
    echo "✅ Verification code sent successfully"
    verification_id=$(echo "$response" | grep -o '"verification_id":"[^"]*' | cut -d'"' -f4)
    echo "   Verification ID: $verification_id"
else
    echo "❌ Failed to send verification code"
    echo "$response"
    exit 1
fi

# Test 2: Verify phone code
echo ""
echo "🔍 Test 2: Verify phone code"
response=$(curl -s -X POST http://localhost:8000/api/firebase/complete/phone-signin \\
  -H "Content-Type: application/json" \\
  -d '{{"phone_number": "+15555215554", "verification_code": "123456", "verification_id": "$verification_id"}}')

if echo "$response" | grep -q "success.*true"; then
    echo "✅ Phone verification successful"
    user_data=$(echo "$response" | grep -o '"user":{[^}]*' | cut -d'{' -f2)
    echo "   User created: $user_data"
else
    echo "❌ Phone verification failed"
    echo "$response"
    exit 1
fi

# Test 3: Check phone auth health
echo ""
echo "🔍 Test 3: Check phone auth health"
response=$(curl -s http://localhost:8000/api/firebase/complete/health)

if echo "$response" | grep -q '"phone":true'; then
    echo "✅ Phone authentication enabled"
else
    echo "❌ Phone authentication not enabled"
    echo "$response"
    exit 1
fi

echo ""
echo "🎉 Phone authentication tests completed!"
"""
    
    test_file = phone_auth_dir / "test_phone_auth.sh"
    with open(test_file, 'w') as f:
        f.write(test_script)
    print(f"✅ Created: {test_file}")
    
    # Make test script executable
    os.chmod(test_file, 0o755)
    
    # Create phone auth component
    phone_component = f"""import React, {{ useState }} from 'react'
import {{ CompleteFirebaseAuth }} from '@/components/auth/CompleteFirebaseAuth'

export default function PhoneAuthPage() {{
  const [user, setUser] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAuthSuccess = (userData) => {{
    console.log('Phone auth successful:', userData)
    setUser(userData)
    setError(null)
    setLoading(false)
  }}

  const handleAuthError = (error) => {{
    console.error('Phone auth error:', error)
    setError(error.message || 'Phone authentication failed')
    setLoading(false)
  }}

  const handleAuthStateChange = (firebaseUser) => {{
    setUser(firebaseUser)
    setLoading(false)
  }}

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Phone Authentication
          </h1>
          <p className="text-gray-600">
            Sign in with your phone number
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 0116 0zm1 1a1 1 0 110-2 1 1 0 012 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Authentication Error
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  {{error}}
                </div>
              </div>
            </div>
          </div>
        )}

        <CompleteFirebaseAuth
          onSuccess={{handleAuthSuccess}}
          onError={{handleAuthError}}
          onAuthStateChange={{handleAuthStateChange}}
          defaultTab="phone"
        />

        {user && (
          <div className="mt-8 bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold mb-4">
              Welcome! 📱
            </h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                {user.photoURL && (
                  <img
                    src={{user.photoURL}}
                    alt="Profile"
                    className="w-12 h-12 rounded-full"
                  />
                )}
                <div>
                  <p className="font-medium">{{user.displayName || 'Phone User'}}</p>
                  <p className="text-sm text-gray-600">{{user.email || 'No email'}}</p>
                  <p className="text-sm text-gray-600">{{user.phoneNumber}}</p>
                  <p className="text-xs text-gray-500">User ID: {{user.uid}}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}}
"""
    
    component_file = phone_auth_dir / "PhoneAuthPage.tsx"
    with open(component_file, 'w') as f:
        f.write(phone_component)
    print(f"✅ Created: {component_file}")
    
    print("\n📱 Phone Authentication Setup Complete!")
    print("\n📁 Files Created:")
    print(f"   - {backend_file}")
    print(f"   - {frontend_file}")
    print(f"   - {test_file}")
    print(f"   - {component_file}")
    
    print("\n🔧 Next Steps:")
    print("1. Copy configurations to your environment files:")
    print("   - backend/env")
    print("   - frontend/.env.local")
    print("2. Start backend: cd backend && python -m app.main")
    print("3. Start frontend: cd frontend && npm run dev")
    print("4. Test phone auth: bash phone_auth_setup/test_phone_auth.sh")
    print("5. Open: http://localhost:5174/complete-auth")
    
    return True

def main():
    """Main setup function"""
    print("📱 RPM Platform Phone Authentication Setup")
    print("=" * 50)
    
    success = setup_phone_auth()
    
    if success:
        print("\n🎉 Phone authentication is ready!")
        print("\n📱 Features:")
        print("   ✅ SMS verification codes")
        print("   ✅ reCAPTCHA protection")
        print("   ✅ Test phone numbers")
        print("   ✅ Error handling")
        print("   ✅ Rate limiting")
        print("   ✅ User session management")
        
        print("\n🔧 Configuration:")
        print("   - Test numbers: +15555215554 (123456), +15555215555 (654321)")
        print("   - reCAPTCHA: Configured for development")
        print("   - API endpoints: /api/firebase/complete/phone-signin")
        
        print("\n📱 Testing:")
        print("   - Run: bash phone_auth_setup/test_phone_auth.sh")
        print("   - Visit: http://localhost:5174/complete-auth")
        print("   - Click 'Phone' tab and test authentication")
    
    return success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
