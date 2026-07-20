# 🚀 Supabase Database Deployment Guide

## **Step 1: Access Supabase Dashboard**

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Select your project: `jnxftsxmmmllutqtlbhj`
3. Go to **SQL Editor** from the left menu

## **Step 2: Execute Database Schema**

1. **Copy the complete schema** from `supabase_schema.txt`
2. **Paste** the entire SQL content into the SQL Editor
3. **Click "Run"** to execute the schema

### **Schema Contents:**
- ✅ UUID extension
- ✅ Core tables (patients, doctors, appointments, vitals, alerts)
- ✅ Performance indexes
- ✅ Row Level Security (RLS) policies
- ✅ Real-time subscriptions
- ✅ Sample data for testing

## **Step 3: Verify Schema Creation**

After execution, verify these tables exist:

```sql
-- Check tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

**Expected Tables:**
- `patients`
- `doctors` 
- `appointments`
- `vitals`
- `alerts`

## **Step 4: Test Real-time Subscriptions**

1. Go to **Database** → **Replication**
2. Verify these tables are enabled for real-time:
   - ✅ `vitals`
   - ✅ `alerts` 
   - ✅ `appointments`

## **Step 5: Configure Row Level Security**

1. Go to **Authentication** → **Policies**
2. Verify these policies are active:
   - ✅ `Users can view patients`
   - ✅ `Users can insert patients`
   - ✅ `Users can update patients`
   - ✅ Similar policies for doctors, appointments, vitals, alerts

## **Step 6: Test Sample Data**

Verify sample data was inserted:

```sql
-- Check sample patients
SELECT full_name, status, room_number FROM patients LIMIT 5;

-- Check sample vitals  
SELECT COUNT(*) as vitals_count FROM vitals;

-- Check sample alerts
SELECT severity, title, status FROM alerts LIMIT 5;
```

## **Step 7: API Testing**

Test the Supabase API endpoints:

```bash
# Test patients endpoint
curl -X GET "https://jnxftsxmmmllutqtlbhj.supabase.co/rest/v1/patients?select=*" \
  -H "apikey: YOUR_SERVICE_ROLE_KEY"

# Test vitals endpoint
curl -X GET "https://jnxftsxmmmllutqtlbhj.supabase.co/rest/v1/vitals?select=*" \
  -H "apikey: YOUR_SERVICE_ROLE_KEY"
```

## **Step 8: Real-time Testing**

Test real-time subscriptions in browser console:

```javascript
// Test real-time connection
import { supabase } from './src/lib/supabase.js';

// Subscribe to vitals changes
const vitalsSubscription = supabase
  .channel('vitals-changes')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'vitals' },
    (payload) => console.log('Vitals change:', payload)
  )
  .subscribe();

// Subscribe to alerts
const alertsSubscription = supabase
  .channel('alerts-changes') 
  .on('postgres_changes',
    { event: '*', schema: 'public', table: 'alerts' },
    (payload) => console.log('Alert change:', payload)
  )
  .subscribe();
```

## **✅ Deployment Verification Checklist**

- [ ] Schema executed successfully without errors
- [ ] All 5 tables created
- [ ] Indexes created for performance
- [ ] RLS policies enabled
- [ ] Real-time subscriptions active
- [ ] Sample data inserted
- [ ] API endpoints responding
- [ ] Frontend can connect to Supabase

## **🔑 Required Credentials**

**Supabase Project:**
- **URL**: `https://jnxftsxmmmllutqtlbhj.supabase.co`
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Service Role Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

**Firebase Project:**
- **Project ID**: `rpm-platform-a2c6c`
- **Web API Key**: `your_firebase_api_key`

## **🚨 Troubleshooting**

### **Schema Execution Errors:**
- **"Permission denied"**: Check service role key permissions
- **"Table already exists"**: Safe to ignore, means previous execution succeeded
- **"Syntax error"**: Check SQL syntax in schema file

### **Real-time Not Working:**
- Check if tables are in `supabase_realtime` publication
- Verify RLS policies allow real-time access
- Check network connectivity

### **API Connection Issues:**
- Verify CORS settings include your frontend URL
- Check service role key is correct
- Ensure project is active

## **🎯 Next Steps**

1. **Update environment files** with real credentials
2. **Test complete integration** with live data
3. **Enable Firebase authentication** in console
4. **Deploy to production** when ready

---

**🎉 Your Supabase database is now ready for production!**
