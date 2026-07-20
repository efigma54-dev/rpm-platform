# 🪟 Windows Production Commands - RPM Platform

## **Current Status** ✅
- Backend is already running on port 8000
- Health check is working: `curl http://localhost:8000/health`
- No need to restart - server is operational

## **Windows Production Server Options**

### **Option 1: Use Current Running Server** ✅ RECOMMENDED
The backend is already running and healthy. No action needed.

### **Option 2: If You Need to Restart**
```powershell
# Stop current server (Ctrl+C in terminal)
# Then use Windows-compatible uvicorn:
cd d:\rpm-platform\backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1

# Or use the Windows script:
python run_production_windows.py
```

### **Option 3: Development Mode**
```powershell
cd d:\rpm-platform\backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## **Windows Limitations**
- Gunicorn doesn't work on Windows (fcntl module issue)
- Use uvicorn instead (recommended for Windows)
- Single worker limitation on Windows

## **Health Check Verification**
```powershell
curl http://localhost:8000/health
# Should return: {"status": "healthy", ...}
```

## **Frontend Build**
```powershell
cd d:\rpm-platform\frontend
npm run build
```

## **Production Deployment**
For Windows production deployment, consider:
- Docker Desktop with Linux containers
- Cloud deployment (Vercel + Render)
- Windows Server with IIS + uvicorn

## **Current Server Status**
✅ **Backend**: Running on http://localhost:8000  
✅ **Health Check**: Working  
✅ **API Docs**: Available at http://localhost:8000/docs  
✅ **Frontend**: Available at http://localhost:5174
