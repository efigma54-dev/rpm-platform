from fastapi import APIRouter
from app.api.v1.endpoints.patients import router as patients_router
from app.api.v1.endpoints.appointments import router as appointments_router
from app.api.v1.endpoints.doctors import router as doctors_router
from app.api.v1.endpoints.nurses import router as nurses_router
from app.api.v1.endpoints import vitals, alerts, dashboard, analytics
from app.api import auth_endpoints

router = APIRouter()
router.include_router(auth_endpoints.router, prefix="/auth", tags=["Authentication"])
router.include_router(patients_router,     prefix="/patients",     tags=["Patients"])
router.include_router(appointments_router,  prefix="/appointments",  tags=["Appointments"])
router.include_router(doctors_router,       prefix="/doctors",       tags=["Doctors"])
router.include_router(nurses_router,        prefix="/nurses",        tags=["Nurses"])
router.include_router(vitals.router,       prefix="/vitals",       tags=["Vitals"])
router.include_router(alerts.router,       prefix="/alerts",       tags=["Alerts"])
router.include_router(dashboard.router,    prefix="/dashboard",    tags=["Dashboard"])
router.include_router(analytics.router,      prefix="/analytics",     tags=["Analytics"])

# Supabase endpoints temporarily disabled
# router.include_router(supabase_patients_router,        prefix="/supabase/patients",     tags=["Supabase Patients"])
# router.include_router(supabase_appointments_router,     prefix="/supabase/appointments",  tags=["Supabase Appointments"])
# router.include_router(supabase_vitals_router,           prefix="/supabase/vitals",       tags=["Supabase Vitals"])
# router.include_router(supabase_alerts_router,            prefix="/supabase/alerts",       tags=["Supabase Alerts"])
# router.include_router(supabase_dashboard_router,        prefix="/supabase/dashboard",    tags=["Supabase Dashboard"])
