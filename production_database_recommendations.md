# 🗄️ Production Database Recommendations for RPM Platform

## **Critical Database Security for Healthcare**

### **1. Enable Point-In-Time Recovery (PITR)**

**Supabase Configuration:**
1. Go to Supabase Dashboard → Settings → Database
2. Scroll to "Point-in-Time Recovery"
3. Click "Enable PITR"
4. Set retention period (recommended: 30 days for healthcare)

**Why Critical for Healthcare:**
- Recover from accidental data deletion
- Investigate security incidents
- Meet HIPAA data retention requirements
- Audit trail compliance

### **2. Configure Daily Backups**

**Automated Backup Script:**
```python
# scripts/daily_database_backup.py
import os
import requests
import json
from datetime import datetime

def supabase_export():
    """Export critical tables for daily backup"""
    tables = [
        'patients',
        'doctors', 
        'appointments',
        'vitals',
        'alerts',
        'audit_logs',
        'user_roles'
    ]
    
    backup_data = {}
    
    for table in tables:
        # Use Supabase API to export table
        response = requests.post(
            f"{os.getenv('SUPABASE_URL')}/rest/v1/rpc/export_table",
            headers={
                'apikey': os.getenv('SUPABASE_SERVICE_ROLE_KEY'),
                'Authorization': f'Bearer {os.getenv("SUPABASE_SERVICE_ROLE_KEY")}'
            },
            json={'table_name': table}
        )
        
        if response.status_code == 200:
            backup_data[table] = response.json()
    
    # Save backup with timestamp
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    backup_file = f"backups/rpm_backup_{timestamp}.json"
    
    with open(backup_file, 'w') as f:
        json.dump(backup_data, f, indent=2)
    
    print(f"Backup saved: {backup_file}")

# Schedule with cron (daily at 2 AM)
# 0 2 * * * /usr/bin/python3 /path/to/daily_database_backup.py
```

### **3. Database Connection Pooling**

**Production Connection Settings:**
```python
# In backend/app/core/database.py
from sqlalchemy import create_engine
from sqlalchemy.pool import QueuePool

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=20,          # Number of connections to maintain
    max_overflow=30,       # Additional connections under load
    pool_timeout=30,       # Time to wait for connection
    pool_recycle=3600,     # Recycle connections every hour
    pool_pre_ping=True,    # Validate connections before use
)
```

### **4. Read Replicas for Performance**

**Supabase Read Replica Setup:**
1. Contact Supabase support for read replica
2. Configure application to use replica for read operations
3. Route write operations to primary database

```python
# Read replica routing
class DatabaseRouter:
    def __init__(self):
        self.primary_engine = create_engine(PRIMARY_DB_URL)
        self.replica_engine = create_engine(REPLICA_DB_URL)
    
    def get_read_engine(self):
        """Get engine for read operations"""
        return self.replica_engine
    
    def get_write_engine(self):
        """Get engine for write operations"""
        return self.primary_engine
```

### **5. Database Monitoring**

**Critical Metrics to Monitor:**
- Connection pool usage
- Query performance
- Slow queries (>1 second)
- Database size growth
- Backup success/failure
- PITR restoration tests

**Monitoring Script:**
```python
def monitor_database_health():
    """Check database health metrics"""
    metrics = {
        'connection_pool_usage': check_pool_usage(),
        'slow_queries': get_slow_queries(),
        'database_size': get_database_size(),
        'backup_status': check_backup_status(),
        'pitr_status': check_pitr_status()
    }
    
    # Alert if any metric exceeds thresholds
    if metrics['connection_pool_usage'] > 0.8:
        send_alert("High database connection pool usage")
    
    if metrics['slow_queries'] > 10:
        send_alert("High number of slow queries detected")
    
    return metrics
```

### **6. Data Retention Policies**

**Healthcare Data Retention:**
```sql
-- Data retention policy for different data types

-- Patient data: Keep for 7 years (HIPAA minimum)
CREATE OR REPLACE FUNCTION cleanup_old_patient_data()
RETURNS void AS $$
BEGIN
    -- Archive patients discharged > 7 years ago
    UPDATE patients 
    SET archived = true 
    WHERE discharge_date < NOW() - INTERVAL '7 years';
END;
$$ LANGUAGE plpgsql;

-- Vitals data: Keep for 2 years
CREATE OR REPLACE FUNCTION cleanup_old_vitals()
RETURNS void AS $$
BEGIN
    -- Archive vitals older than 2 years
    UPDATE vitals 
    SET archived = true 
    WHERE timestamp < NOW() - INTERVAL '2 years';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup functions (monthly)
SELECT cron.schedule(
    'monthly-data-cleanup',
    '0 2 1 * *',  -- 2 AM on 1st of each month
    'SELECT cleanup_old_patient_data(); SELECT cleanup_old_vitals();'
);
```

### **7. Database Security Hardening**

**Additional Security Measures:**
```sql
-- Restrict database access by IP
ALTER ROLE postgres SET login_host = '10.0.0.0/8';

-- Enable row-level security on all tables
ALTER DATABASE your_database SET row_security = on;

-- Set up database audit logging
ALTER DATABASE your_database SET log_statement = 'mod';
ALTER DATABASE your_database SET log_min_duration_statement = 1000;
```

### **8. High Availability Setup**

**Multi-Region Replication:**
1. Set up read replicas in different regions
2. Configure automatic failover
3. Implement cross-region backup storage

**Failover Script:**
```python
def database_failover():
    """Automatic database failover procedure"""
    try:
        # Test primary database connection
        primary_health = test_database_connection(PRIMARY_DB_URL)
        
        if not primary_health:
            logger.error("Primary database down, initiating failover")
            
            # Switch to replica
            switch_to_replica()
            
            # Send alert
            send_critical_alert("Database failover initiated")
            
            return False
        else:
            return True
            
    except Exception as e:
        logger.error(f"Failover check failed: {e}")
        return False
```

### **9. Performance Optimization**

**Index Optimization:**
```sql
-- Add composite indexes for common queries
CREATE INDEX CONCURRENTLY idx_patients_status_admission 
ON patients(status, admission_date DESC) 
WHERE deleted_at IS NULL;

CREATE INDEX CONCURRENTLY idx_vitals_patient_timestamp 
ON vitals(patient_id, timestamp DESC) 
WHERE deleted_at IS NULL;

-- Partial indexes for better performance
CREATE INDEX CONCURRENTLY idx_active_alerts 
ON alerts(created_at DESC) 
WHERE status = 'active' AND deleted_at IS NULL;
```

### **10. Compliance Reporting**

**Monthly Compliance Reports:**
```python
def generate_compliance_report():
    """Generate HIPAA compliance report"""
    report = {
        'data_retention': check_retention_compliance(),
        'access_logs': get_access_logs(),
        'backup_status': check_backup_compliance(),
        'security_incidents': get_security_incidents(),
        'audit_trail': get_audit_trail_summary()
    }
    
    # Save report for compliance review
    timestamp = datetime.now().strftime('%Y%m')
    report_file = f"compliance_reports/compliance_{timestamp}.json"
    
    with open(report_file, 'w') as f:
        json.dump(report, f, indent=2, default=str)
    
    return report_file
```

---

## **🚨 Critical Production Database Checklist**

### **Before Launch:**
- [ ] Enable PITR in Supabase
- [ ] Set up daily automated backups
- [ ] Configure connection pooling
- [ ] Set up read replicas (if expecting high load)
- [ ] Implement database monitoring
- [ ] Configure data retention policies
- [ ] Set up high availability
- [ ] Optimize database indexes
- [ ] Test backup restoration
- [ ] Test failover procedures

### **Ongoing Maintenance:**
- [ ] Monitor database performance daily
- [ ] Test backup restoration monthly
- [ ] Review retention policies quarterly
- [ ] Update security patches monthly
- [ ] Generate compliance reports monthly
- [ ] Test failover procedures quarterly

---

## **📊 Database Architecture Summary**

```
Primary Database: Supabase PostgreSQL
Replication: Point-in-Time Recovery (30 days)
Backups: Daily automated + PITR
Security: RLS + Encryption + Audit Logs
Performance: Connection Pooling + Read Replicas
Compliance: HIPAA-aware retention and auditing
High Availability: Multi-region failover ready
```

---

**Database Recommendations Created**: May 11, 2026  
**Status**: ✅ **Production Database Guidelines Complete**  
**Next Phase**: 🚀 **Implementation & Testing**
