# Supabase Database Integration Setup Guide

This guide will help you set up Supabase database integration for the RPM Platform.

## 🚀 Quick Start

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/login and create a new project
3. Choose your database region and create project
4. Wait for the project to be ready (2-3 minutes)

### 2. Get Your Credentials
From your Supabase project dashboard:
- Go to **Settings** → **API**
- Copy your **Project URL** and **anon public key**

### 3. Configure Environment Variables

#### Backend (.env)
```bash
# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Database (optional - will use Supabase if not set)
DATABASE_URL=postgresql://postgres:[password]@db.[project-id].supabase.co:5432/postgres
```

#### Frontend (.env.local)
```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# API Configuration
VITE_API_BASE_URL=http://localhost:8000
```

### 4. Set Up Database Schema
Run the provided SQL schema in your Supabase SQL Editor:

```sql
-- Copy the contents from supabase_schema.sql
```

## 📋 Database Tables

The integration includes these tables:

### Core Tables
- **patients** - Patient information and demographics
- **doctors** - Doctor profiles linked to auth users
- **appointments** - Patient appointments with doctors
- **vitals** - Patient vital measurements
- **alerts** - System alerts and notifications

### Analytics Tables
- **appointment_statistics** - Appointment analytics
- **doctor_wise_appointments** - Doctor appointment metrics
- **patient_wise_appointments** - Patient appointment history
- **today_appointments** - Today's appointments view
- **total_appointments** - Aggregate appointment data

## 🔧 API Endpoints

### Supabase API Routes
- `GET /api/v1/supabase/patients` - List patients
- `POST /api/v1/supabase/patients` - Create patient
- `GET /api/v1/supabase/patients/{id}` - Get patient
- `PUT /api/v1/supabase/patients/{id}` - Update patient
- `DELETE /api/v1/supabase/patients/{id}` - Delete patient

- `GET /api/v1/supabase/appointments` - List appointments
- `POST /api/v1/supabase/appointments` - Create appointment
- `GET /api/v1/supabase/appointments/today` - Today's appointments

- `GET /api/v1/supabase/vitals/patient/{id}` - Patient vitals
- `POST /api/v1/supabase/vitals` - Add vitals

- `GET /api/v1/supabase/alerts` - List alerts
- `POST /api/v1/supabase/alerts` - Create alert
- `POST /api/v1/supabase/alerts/{id}/acknowledge` - Acknowledge alert

- `GET /api/v1/supabase/dashboard/stats` - Dashboard statistics

## 🎯 Frontend Components

### Supabase-Powered Pages
- `PatientsPageSupabase` - Patient management with real-time data
- `DashboardPageSupabase` - Medical dashboard with live vitals

### Supabase Components
- `PatientGridCardSupabase` - Patient card component
- `AlertCardSupabase` - Alert display with actions
- `VitalTileSupabase` - Vital measurement display

## 🔒 Authentication Integration

### Firebase + Supabase
The platform supports both Firebase authentication and Supabase:
- **Firebase**: For user authentication (email, phone, social)
- **Supabase**: For database operations and real-time features

### Service Account Setup
For backend operations, use the service role key:
```python
# Backend configuration
supabase: Client = create_client(
    supabase_url=settings.supabase_url,
    supabase_key=settings.supabase_service_key
)
```

## 🧪 Testing the Integration

### Backend Testing
```bash
cd backend
python -m pytest tests/test_supabase_integration.py
```

### Frontend Testing
```bash
cd frontend
npm run test
npm run test:e2e
```

### Manual Testing Checklist
- [ ] Backend starts without errors
- [ ] Frontend connects to Supabase
- [ ] Can create/read/update patients
- [ ] Appointments work end-to-end
- [ ] Vitals are recorded and displayed
- [ ] Alerts are generated and acknowledged
- [ ] Dashboard shows real-time data

## 🚨 Troubleshooting

### Common Issues

#### "Missing Supabase environment variables"
**Solution**: Check your .env files contain the correct variables

#### "CORS errors"
**Solution**: Add your frontend URL to Supabase CORS settings:
1. Go to Supabase → Settings → API
2. Add `http://localhost:5173` to CORS origins

#### "Connection refused"
**Solution**: 
1. Verify Supabase URL is correct
2. Check network connectivity
3. Ensure API keys are valid

#### "TypeScript errors"
**Solution**: The types have been updated to be compatible. Restart your dev server.

### Debug Mode
Enable debug logging:
```python
# backend
export DEBUG=true
export LOG_LEVEL=DEBUG

# frontend
export VITE_DEBUG=true
```

## 📊 Monitoring & Analytics

### Real-time Features
- Patient vitals monitoring
- Live dashboard updates
- Alert notifications
- Appointment status changes

### Performance Metrics
- Query performance tracking
- Connection health monitoring
- Error rate monitoring

## 🔄 Migration from Mock Data

### Step 1: Backup Current Data
```bash
# Export mock data if needed
curl http://localhost:8000/api/v1/patients > patients_backup.json
```

### Step 2: Update Components
Replace mock components with Supabase versions:
```tsx
// Before
import PatientsPage from '@/pages/PatientsPage'

// After  
import PatientsPageSupabase from '@/pages/PatientsPageSupabase'
```

### Step 3: Update Routes
Update your routing configuration to use new components.

## 🎉 Next Steps

Once set up:
1. **Test all features** with real data
2. **Configure Row Level Security** in Supabase for multi-tenancy
3. **Set up real-time subscriptions** for live updates
4. **Configure backups** in Supabase settings
5. **Monitor performance** and optimize queries

## 📞 Support

If you encounter issues:
1. Check the [Supabase Documentation](https://supabase.com/docs)
2. Review the error logs in both frontend and backend
3. Verify your environment variables are correctly set
4. Test with the Supabase SQL Editor

---

**🚀 Your RPM Platform is now ready for production with Supabase!**
