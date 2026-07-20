"""
Test authentication endpoint to isolate authentication issues
"""
from fastapi import FastAPI, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.api.v1.dependencies import get_current_user

app = FastAPI()
security = HTTPBearer()

@app.get("/test-auth")
async def test_auth(current_user: dict = Depends(get_current_user)):
    """Test authentication endpoint"""
    return {
        "message": "Authentication working",
        "user": current_user,
        "status": "success"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
