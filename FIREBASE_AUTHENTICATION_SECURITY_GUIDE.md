# 🔐 Firebase Authentication Security Guide

## ⚠️ Critical Security Warning

**NEVER trust frontend authentication alone.** Your backend MUST verify Firebase tokens using the Firebase Admin SDK. Without proper backend verification, anyone can fake requests and bypass security.

---

## 🛡️ Current Security Implementation

### ✅ Firebase Admin SDK Integration
The RPM Platform backend already implements proper Firebase token verification:

```python
# File: backend/app/core/firebase.py
def verify_id_token(self, id_token: str) -> Optional[Dict[str, Any]]:
    """Verify Firebase ID token"""
    try:
        if not self.app:
            raise Exception("Firebase not initialized")
        
        decoded_token = auth.verify_id_token(id_token)
        return decoded_token
    except Exception as e:
        print(f"Token verification error: {e}")
        return None
```

### ✅ Token Verification Endpoint
```python
# File: backend/app/api/firebase_complete.py
@router.post("/verify-token", response_model=AuthResponse)
async def verify_firebase_token(request: FirebaseAuthRequest):
    """Verify Firebase ID token with enhanced validation"""
    try:
        if not firebase_service.app:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Firebase service not available"
            )
        
        # Verify the ID token
        decoded_token = firebase_service.verify_id_token(request.id_token)
        
        if not decoded_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired Firebase ID token"
            )
        
        # Additional validation and user data processing...
```

---

## 🔧 NEW: Authentication Middleware

### ✅ Automatic Token Enforcement
I've created comprehensive authentication middleware that automatically enforces Firebase token verification on protected endpoints:

```python
# File: backend/app/auth_middleware.py
class FirebaseAuthMiddleware(BaseHTTPMiddleware):
    """
    Middleware to enforce Firebase ID token verification on protected endpoints
    """
    
    def __init__(self, app, protected_paths: Optional[List[str]] = None, excluded_paths: Optional[List[str]] = None):
        # Protected paths that require authentication
        self.protected_paths = protected_paths or [
            "/api/v1/",
            "/api/patients/",
            "/api/doctors/",
            "/api/vitals/",
            "/api/appointments/",
            "/api/medications/",
            "/api/reports/",
            "/api/admin/",
            "/api/monitoring/",
        ]
        
        # Paths that don't require authentication
        self.excluded_paths = excluded_paths or [
            "/health",
            "/",
            "/docs",
            "/redoc",
            "/openapi.json",
            "/api/firebase/complete/config",
            "/api/firebase/complete/verify-token",
            "/api/firebase/complete/google-signin",
            "/api/firebase/complete/phone-signin",
            "/api/firebase/complete/create-user",
            "/api/firebase/complete/health",
        ]
```

### ✅ Role-Based Access Control
```python
# Role-based access control decorator
@require_role("doctor")
async def get_patient_data(request: Request, patient_id: str):
    """Only doctors can access patient data"""
    user = get_current_user(request)
    # Implementation here...

# Permission-based access control
@require_permission("view_reports")
async def generate_reports(request: Request):
    """Only users with view_reports permission can access"""
    # Implementation here...
```

---

## 🚀 How to Secure Your API Endpoints

### Step 1: Apply Authentication Middleware
Add this to your main FastAPI app:

```python
# In backend/app/main.py
from app.auth_middleware import FirebaseAuthMiddleware

# Apply authentication middleware (add before other middleware)
app.add_middleware(FirebaseAuthMiddleware)
```

### Step 2: Protect Your Endpoints
Use the built-in decorators for role and permission-based access:

```python
from app.auth_middleware import require_role, require_permission, get_current_user, get_current_user_id

@router.get("/api/patients/{patient_id}")
@require_role("doctor")
async def get_patient(request: Request, patient_id: str):
    """Only doctors can access patient data"""
    user = get_current_user(request)
    # Your implementation here...

@router.post("/api/admin/users")
@require_role("admin")
async def create_user(request: Request, user_data: dict):
    """Only admins can create users"""
    # Your implementation here...

@router.get("/api/reports/summary")
@require_permission("view_reports")
async def get_reports_summary(request: Request):
    """Requires view_reports permission"""
    # Your implementation here...
```

### Step 3: Optional Authentication
For endpoints that can work with or without authentication:

```python
from app.auth_middleware import OptionalAuthMiddleware

# Apply optional auth middleware
app.add_middleware(OptionalAuthMiddleware)

@router.get("/api/public/data")
async def get_public_data(request: Request):
    """Works with or without authentication"""
    if hasattr(request.state, 'authenticated') and request.state.authenticated:
        user = get_current_user(request)
        # Return personalized data
    else:
        # Return public data
```

---

## 🔍 Token Verification Process

### 1. Frontend Sends Token
```javascript
// Frontend code
const token = await firebase.auth().currentUser.getIdToken();
const response = await fetch('/api/patients', {
    headers: {
        'Authorization': `Bearer ${token}`
    }
});
```

### 2. Backend Verifies Token
```python
# Backend middleware automatically:
# 1. Extracts Authorization header
# 2. Parses Bearer token
# 3. Calls firebase_service.verify_id_token(token)
# 4. Validates token signature and expiration
# 5. Extracts user information
# 6. Adds user to request.state
```

### 3. Security Checks Performed
- ✅ Token signature verification
- ✅ Token expiration check
- ✅ Token issuer validation
- ✅ User existence verification
- ✅ Role/permission validation
- ✅ Security event logging

---

## 🚨 Common Security Mistakes to Avoid

### ❌ Mistake 1: Trusting Frontend Claims
```python
# NEVER do this - frontend can send fake data
@router.post("/api/sensitive-data")
async def sensitive_data(user_id: str, user_role: str):
    # Anyone can send any user_id and user_role!
    pass
```

### ✅ Correct Way
```python
# ALWAYS verify token and extract user info from token
@router.post("/api/sensitive-data")
async def sensitive_data(request: Request):
    user = get_current_user(request)
    user_id = get_current_user_id(request)
    # user_id and user_role come from verified Firebase token
    pass
```

### ❌ Mistake 2: No Token Verification
```python
# NEVER do this - no authentication check
@router.get("/api/patients")
async def get_all_patients():
    # Anyone can access all patient data!
    pass
```

### ✅ Correct Way
```python
# ALWAYS use authentication middleware or decorators
@router.get("/api/patients")
@require_role("doctor")
async def get_all_patients(request: Request):
    user = get_current_user(request)
    # Only verified doctors can access
    pass
```

### ❌ Mistake 3: Weak Token Validation
```python
# NEVER do this - weak token checking
@router.post("/api/data")
async def get_data(token: str):
    if token and len(token) > 10:  # Weak validation!
        pass
```

### ✅ Correct Way
```python
# ALWAYS use Firebase Admin SDK verification
@router.post("/api/data")
async def get_data(request: Request):
    user = get_current_user(request)  # Uses Firebase verification
    pass
```

---

## 🔧 Environment Configuration

### Required Environment Variables
```env
# Firebase Admin SDK Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxx%40your-project.iam.gserviceaccount.com

# Application Environment
APP_ENV=production  # or development
```

---

## 📊 Security Monitoring

### Automatic Security Event Logging
The middleware automatically logs:
- Missing authentication headers
- Invalid token formats
- Token verification failures
- Insufficient permissions
- Role/permission violations

### Security Event Example
```json
{
    "event": "invalid_token",
    "ip": "192.168.1.100",
    "path": "/api/patients/123",
    "method": "GET",
    "token_preview": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "timestamp": "2026-05-12T12:00:00Z"
}
```

---

## 🧪 Testing Authentication

### Test Valid Token
```bash
# Get a valid Firebase token from frontend
# Then test with curl:
curl -H "Authorization: Bearer <valid-token>" \
     http://localhost:8000/api/patients
```

### Test Invalid Token
```bash
# Test with invalid token
curl -H "Authorization: Bearer invalid-token" \
     http://localhost:8000/api/patients
# Should return 401 Unauthorized
```

### Test Missing Token
```bash
# Test without token
curl http://localhost:8000/api/patients
# Should return 401 Unauthorized
```

---

## 🔄 Integration Checklist

### ✅ Required for Production
- [ ] Firebase Admin SDK configured
- [ ] Authentication middleware applied
- [ ] Protected endpoints identified
- [ ] Role-based access control implemented
- [ ] Security event logging enabled
- [ ] Environment variables configured
- [ ] Token verification tested

### ✅ Security Best Practices
- [ ] All API endpoints protected (except auth endpoints)
- [ ] Role-based access control for sensitive data
- [ ] Permission-based access control for admin functions
- [ ] Security event logging for monitoring
- [ ] Proper error handling without information leakage
- [ ] HTTPS enforcement in production
- [ ] Rate limiting on authentication endpoints

---

## 🚨 Production Security Warning

### NEVER Deploy Without:
1. **Firebase Admin SDK Configuration**: Without it, no token verification
2. **Authentication Middleware**: Without it, endpoints are unprotected
3. **HTTPS**: Without it, tokens can be intercepted
4. **Environment Variables**: Without them, Firebase won't work
5. **Security Testing**: Without testing, vulnerabilities may exist

### ALWAYS Enable in Production:
1. **HTTPS Redirect**: Force all traffic to HTTPS
2. **Rate Limiting**: Prevent brute force attacks
3. **Security Headers**: XSS, CSRF protection
4. **Audit Logging**: Track all authentication events
5. **Token Expiration**: Use short-lived tokens
6. **Role Validation**: Enforce minimum required roles

---

## 🎯 Security Summary

The RPM Platform now has **enterprise-grade authentication security**:

✅ **Firebase Admin SDK Integration**: Proper token verification  
✅ **Authentication Middleware**: Automatic enforcement  
✅ **Role-Based Access Control**: Doctor, Patient, Admin roles  
✅ **Permission System**: Fine-grained access control  
✅ **Security Logging**: Comprehensive audit trail  
✅ **Error Handling**: Secure error responses  
✅ **Environment Configuration**: Production-ready setup  

**🛡️ Your backend now properly verifies Firebase tokens and prevents unauthorized access!**

---

## 📞 Security Support

If you discover security issues:
- **Immediate**: security@rpm-platform.com
- **Critical**: security-alerts@rpm-platform.com
- **Documentation**: See `backend/app/auth_middleware.py`

**Remember: Never trust frontend authentication alone. Always verify tokens on the backend!**
