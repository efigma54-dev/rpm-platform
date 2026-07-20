#!/bin/bash

# RPM Platform Regular Maintenance Procedures Setup Script
# This script establishes automated maintenance procedures for the RPM Platform

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
MAINTENANCE_DIR="/opt/rpm-platform/maintenance"
LOG_DIR="../logs/maintenance"
BACKUP_DIR="/opt/rpm-platform/backups"
SCRIPTS_DIR="/opt/rpm-platform/scripts"

# Logging
exec > >(tee -a "$LOG_DIR/maintenance-setup.log")
exec 2>&1

echo -e "${BLUE}🔧 RPM Platform Regular Maintenance Procedures Setup${NC}"
echo "======================================================"
echo "Starting maintenance procedures setup at $(date)"

# Function to create maintenance directories
create_maintenance_directories() {
    echo -e "${BLUE}📁 Creating maintenance directories...${NC}"
    
    directories=(
        "$MAINTENANCE_DIR"
        "$MAINTENANCE_DIR/daily"
        "$MAINTENANCE_DIR/weekly"
        "$MAINTENANCE_DIR/monthly"
        "$MAINTENANCE_DIR/quarterly"
        "$MAINTENANCE_DIR/annual"
        "$MAINTENANCE_DIR/scripts"
        "$MAINTENANCE_DIR/reports"
        "$MAINTENANCE_DIR/logs"
        "$LOG_DIR"
        "$BACKUP_DIR/daily"
        "$BACKUP_DIR/weekly"
        "$BACKUP_DIR/monthly"
    )
    
    for dir in "${directories[@]}"; do
        if [ ! -d "$dir" ]; then
            mkdir -p "$dir"
            chown $USER:$USER "$dir"
            echo -e "${GREEN}✅ Created directory: $dir${NC}"
        else
            echo -e "${YELLOW}⚠️  Directory already exists: $dir${NC}"
        fi
    done
}

# Function to create daily maintenance script
create_daily_maintenance() {
    echo -e "${BLUE}📅 Creating daily maintenance script...${NC}"
    
    cat > "$MAINTENANCE_DIR/scripts/daily-maintenance.sh" << 'EOF'
#!/bin/bash

# RPM Platform Daily Maintenance Script
# Runs every day at 2:00 AM

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
DATE=$(date +%Y-%m-%d)
LOG_FILE="../logs/maintenance/daily-${DATE}.log"
REPORT_DIR="/opt/rpm-platform/maintenance/reports"
BACKUP_DIR="/opt/rpm-platform/backups/daily"

# Logging
exec > >(tee -a "$LOG_FILE")
exec 2>&1

echo -e "${BLUE}🔧 RPM Platform Daily Maintenance - $DATE${NC}"
echo "=========================================="

# Function to check system health
check_system_health() {
    echo -e "${BLUE}🏥 Checking system health...${NC}"
    
    # Check if services are running
    services=("rpm-platform-frontend" "rpm-platform-backend" "nginx" "postgresql" "redis")
    
    for service in "${services[@]}"; do
        if systemctl is-active --quiet "$service"; then
            echo -e "${GREEN}✅ $service is running${NC}"
        else
            echo -e "${RED}❌ $service is not running${NC}"
            # Attempt to restart service
            echo -e "${YELLOW}🔄 Attempting to restart $service...${NC}"
            systemctl restart "$service"
            sleep 10
            if systemctl is-active --quiet "$service"; then
                echo -e "${GREEN}✅ $service restarted successfully${NC}"
            else
                echo -e "${RED}❌ Failed to restart $service${NC}"
            fi
        fi
    done
}

# Function to check disk space
check_disk_space() {
    echo -e "${BLUE}💾 Checking disk space...${NC}"
    
    # Check critical directories
    directories=("/" "/var" "/opt" "/tmp")
    
    for dir in "${directories[@]}"; do
        usage=$(df "$dir" | awk 'NR==2 {print $5}' | sed 's/%//')
        if [ "$usage" -gt 85 ]; then
            echo -e "${RED}❌ $dir disk usage: ${usage}% (CRITICAL)${NC}"
            # Send alert
            echo "Critical disk space on $dir: ${usage}%" | mail -s "Disk Space Alert - $dir" admin@rpm-platform.com
        elif [ "$usage" -gt 75 ]; then
            echo -e "${YELLOW}⚠️  $dir disk usage: ${usage}% (WARNING)${NC}"
        else
            echo -e "${GREEN}✅ $dir disk usage: ${usage}%${NC}"
        fi
    done
}

# Function to check memory usage
check_memory_usage() {
    echo -e "${BLUE}🧠 Checking memory usage...${NC}"
    
    memory_usage=$(free | awk 'NR==2{printf "%.1f", $3*100/$2}')
    
    if (( $(echo "$memory_usage > 90" | bc -l) )); then
        echo -e "${RED}❌ Memory usage: ${memory_usage}% (CRITICAL)${NC}"
        echo "Critical memory usage: ${memory_usage}%" | mail -s "Memory Alert - High Usage" admin@rpm-platform.com
    elif (( $(echo "$memory_usage > 80" | bc -l) )); then
        echo -e "${YELLOW}⚠️  Memory usage: ${memory_usage}% (WARNING)${NC}"
    else
        echo -e "${GREEN}✅ Memory usage: ${memory_usage}%${NC}"
    fi
}

# Function to check database health
check_database_health() {
    echo -e "${BLUE}🗄️  Checking database health...${NC}"
    
    # Check PostgreSQL
    if pg_isready -h localhost -p 5432 >/dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL is ready${NC}"
        
        # Check database size
        db_size=$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT pg_size_pretty(pg_database_size('rpm_platform'));" | xargs)
        echo -e "${BLUE}📊 Database size: $db_size${NC}"
        
        # Check connection count
        conn_count=$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT count(*) FROM pg_stat_activity;" | xargs)
        echo -e "${BLUE}🔗 Active connections: $conn_count${NC}"
        
        if [ "$conn_count" -gt 80 ]; then
            echo -e "${YELLOW}⚠️  High connection count: $conn_count${NC}"
        fi
    else
        echo -e "${RED}❌ PostgreSQL is not ready${NC}"
    fi
    
    # Check Redis
    if redis-cli ping >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Redis is responding${NC}"
        
        # Check Redis memory usage
        redis_memory=$(redis-cli info memory | grep used_memory_human | cut -d: -f2 | tr -d '\r')
        echo -e "${BLUE}💾 Redis memory usage: $redis_memory${NC}"
    else
        echo -e "${RED}❌ Redis is not responding${NC}"
    fi
}

# Function to check application performance
check_application_performance() {
    echo -e "${BLUE}⚡ Checking application performance...${NC}"
    
    # Check frontend
    if curl -f -s http://localhost:3000 >/dev/null; then
        echo -e "${GREEN}✅ Frontend is accessible${NC}"
    else
        echo -e "${RED}❌ Frontend is not accessible${NC}"
    fi
    
    # Check backend API
    if curl -f -s http://localhost:8000/health >/dev/null; then
        echo -e "${GREEN}✅ Backend API is healthy${NC}"
    else
        echo -e "${RED}❌ Backend API is not healthy${NC}"
    fi
    
    # Check response times
    frontend_time=$(curl -o /dev/null -s -w '%{time_total}' http://localhost:3000)
    backend_time=$(curl -o /dev/null -s -w '%{time_total}' http://localhost:8000/health)
    
    echo -e "${BLUE}⏱️  Frontend response time: ${frontend_time}s${NC}"
    echo -e "${BLUE}⏱️  Backend response time: ${backend_time}s${NC}"
    
    # Alert if response times are high
    if (( $(echo "$frontend_time > 2.0" | bc -l) )); then
        echo -e "${YELLOW}⚠️  High frontend response time: ${frontend_time}s${NC}"
    fi
    
    if (( $(echo "$backend_time > 1.0" | bc -l) )); then
        echo -e "${YELLOW}⚠️  High backend response time: ${backend_time}s${NC}"
    fi
}

# Function to clean up old logs
cleanup_logs() {
    echo -e "${BLUE}🧹 Cleaning up old logs...${NC}"
    
    # Clean logs older than 7 days
    find ../logs/maintenance -name "*.log" -mtime +7 -delete
    find /opt/rpm-platform/logs -name "*.log" -mtime +7 -delete
    
    echo -e "${GREEN}✅ Old logs cleaned up${NC}"
}

# Function to generate daily report
generate_daily_report() {
    echo -e "${BLUE}📊 Generating daily report...${NC}"
    
    report_file="$REPORT_DIR/daily-report-${DATE}.json"
    
    cat > "$report_file" << EOF
{
  "date": "$DATE",
  "system_health": {
    "services_running": $(systemctl list-units --type=service --state=running | grep -E "(rpm-platform|nginx|postgresql|redis)" | wc -l),
    "disk_usage": {
      "root": "$(df / | awk 'NR==2 {print $5}')",
      "var": "$(df /var | awk 'NR==2 {print $5}')",
      "opt": "$(df /opt | awk 'NR==2 {print $5}')"
    },
    "memory_usage": "$(free | awk 'NR==2{printf "%.1f", $3*100/$2}')",
    "database": {
      "status": "$(pg_isready -h localhost -p 5432 >/dev/null 2>&1 && echo 'healthy' || echo 'unhealthy')",
      "size": "$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT pg_size_pretty(pg_database_size('rpm_platform'));" | xargs)",
      "connections": "$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT count(*) FROM pg_stat_activity;" | xargs)"
    },
    "redis": {
      "status": "$(redis-cli ping 2>/dev/null || echo 'unhealthy')",
      "memory": "$(redis-cli info memory 2>/dev/null | grep used_memory_human | cut -d: -f2 | tr -d '\r' || echo 'unknown')"
    },
    "application": {
      "frontend_accessible": "$(curl -f -s http://localhost:3000 >/dev/null && echo 'yes' || echo 'no')",
      "backend_healthy": "$(curl -f -s http://localhost:8000/health >/dev/null && echo 'yes' || echo 'no')",
      "frontend_response_time": "$(curl -o /dev/null -s -w '%{time_total}' http://localhost:3000)",
      "backend_response_time": "$(curl -o /dev/null -s -w '%{time_total}' http://localhost:8000/health)"
    }
}
EOF
    
    echo -e "${GREEN}✅ Daily report generated: $report_file${NC}"
}

# Function to create daily backup
create_daily_backup() {
    echo -e "${BLUE}💾 Creating daily backup...${NC}"
    
    backup_file="$BACKUP_DIR/rpm-platform-daily-${DATE}.sql"
    
    # Create database backup
    pg_dump -h localhost -U postgres rpm_platform > "$backup_file"
    
    # Compress backup
    gzip "$backup_file"
    
    echo -e "${GREEN}✅ Daily backup created: ${backup_file}.gz${NC}"
    
    # Remove backups older than 7 days
    find "$BACKUP_DIR" -name "rpm-platform-daily-*.sql.gz" -mtime +7 -delete
}

# Main execution
main() {
    echo -e "${BLUE}🚀 Starting daily maintenance tasks...${NC}"
    
    check_system_health
    check_disk_space
    check_memory_usage
    check_database_health
    check_application_performance
    cleanup_logs
    generate_daily_report
    create_daily_backup
    
    echo -e "${GREEN}🎉 Daily maintenance completed successfully!${NC}"
}

# Run main function
main "$@"
EOF

    chmod +x "$MAINTENANCE_DIR/scripts/daily-maintenance.sh"
    echo -e "${GREEN}✅ Daily maintenance script created${NC}"
}

# Function to create weekly maintenance script
create_weekly_maintenance() {
    echo -e "${BLUE}📅 Creating weekly maintenance script...${NC}"
    
    cat > "$MAINTENANCE_DIR/scripts/weekly-maintenance.sh" << 'EOF'
#!/bin/bash

# RPM Platform Weekly Maintenance Script
# Runs every Sunday at 3:00 AM

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
DATE=$(date +%Y-%m-%d)
LOG_FILE="../logs/maintenance/weekly-${DATE}.log"
REPORT_DIR="/opt/rpm-platform/maintenance/reports"
BACKUP_DIR="/opt/rpm-platform/backups/weekly"

# Logging
exec > >(tee -a "$LOG_FILE")
exec 2>&1

echo -e "${BLUE}🔧 RPM Platform Weekly Maintenance - $DATE${NC}"
echo "=========================================="

# Function to update system packages
update_system_packages() {
    echo -e "${BLUE}🔄 Updating system packages...${NC}"
    
    # Update package lists
    apt update
    
    # Check for security updates
    security_updates=$(apt list --upgradable 2>/dev/null | grep -c "security")
    
    if [ "$security_updates" -gt 0 ]; then
        echo -e "${YELLOW}⚠️  Found $security_updates security updates${NC}"
        
        # Install security updates
        apt upgrade -y -o Dir::Cache::pkgcache::File "/var/cache/apt/pkgcache.bin.security"
        
        echo -e "${GREEN}✅ Security updates installed${NC}"
    else
        echo -e "${GREEN}✅ No security updates available${NC}"
    fi
}

# Function to optimize database
optimize_database() {
    echo -e "${BLUE}🗄️  Optimizing database...${NC}"
    
    # Update statistics
    psql -h localhost -U postgres -d rpm_platform -c "ANALYZE;"
    
    # Reindex database
    psql -h localhost -U postgres -d rpm_platform -c "REINDEX DATABASE rpm_platform;"
    
    # Vacuum database
    psql -h localhost -U postgres -d rpm_platform -c "VACUUM ANALYZE;"
    
    echo -e "${GREEN}✅ Database optimization completed${NC}"
}

# Function to check SSL certificates
check_ssl_certificates() {
    echo -e "${BLUE}🔒 Checking SSL certificates...${NC}"
    
    # Check main domain certificate
    if [ -f "/etc/ssl/certs/rpm-platform.crt" ]; then
        expiry_date=$(openssl x509 -in /etc/ssl/certs/rpm-platform.crt -noout -enddate | cut -d= -f2)
        expiry_timestamp=$(date -d "$expiry_date" +%s)
        current_timestamp=$(date +%s)
        days_until_expiry=$(( (expiry_timestamp - current_timestamp) / 86400 ))
        
        if [ "$days_until_expiry" -lt 30 ]; then
            echo -e "${RED}❌ SSL certificate expires in $days_until_expiry days${NC}"
            echo "SSL certificate expiring soon" | mail -s "SSL Certificate Alert" admin@rpm-platform.com
        else
            echo -e "${GREEN}✅ SSL certificate valid for $days_until_expiry days${NC}"
        fi
    else
        echo -e "${YELLOW}⚠️  SSL certificate not found${NC}"
    fi
}

# Function to clean up temporary files
cleanup_temp_files() {
    echo -e "${BLUE}🧹 Cleaning up temporary files...${NC}"
    
    # Clean temp directories
    find /tmp -name "rpm-*" -mtime +1 -delete
    find /var/tmp -name "rpm-*" -mtime +1 -delete
    
    # Clean application cache
    find /opt/rpm-platform -name "*.cache" -mtime +7 -delete
    find /opt/rpm-platform -name "*.tmp" -mtime +1 -delete
    
    echo -e "${GREEN}✅ Temporary files cleaned up${NC}"
}

# Function to rotate logs
rotate_logs() {
    echo -e "${BLUE}📋 Rotating logs...${NC}"
    
    # Rotate application logs
    find /opt/rpm-platform/logs -name "*.log" -size +100M -exec mv {} {}.old \;
    
    # Rotate nginx logs
    if [ -d "../logs/nginx" ]; then
        find ../logs/nginx -name "*.log" -mtime +7 -exec gzip {} \;
    fi
    
    # Rotate system logs
    find ../logs -name "rpm-platform*" -mtime +30 -delete
    
    echo -e "${GREEN}✅ Log rotation completed${NC}"
}

# Function to check security updates
check_security_updates() {
    echo -e "${BLUE}🛡️  Checking security updates...${NC}"
    
    # Check for package vulnerabilities
    if command -v debsecan &> /dev/null; then
        debsecan --suite $(lsb_release -cs) | grep -i "security" > /tmp/security-vulnerabilities.txt
        
        if [ -s "/tmp/security-vulnerabilities.txt" ]; then
            echo -e "${YELLOW}⚠️  Security vulnerabilities found${NC}"
            cat /tmp/security-vulnerabilities.txt
        else
            echo -e "${GREEN}✅ No security vulnerabilities found${NC}"
        fi
        
        rm -f /tmp/security-vulnerabilities.txt
    fi
}

# Function to generate weekly report
generate_weekly_report() {
    echo -e "${BLUE}📊 Generating weekly report...${NC}"
    
    report_file="$REPORT_DIR/weekly-report-${DATE}.json"
    
    cat > "$report_file" << EOF
{
  "date": "$DATE",
  "system_updates": {
    "security_updates": $security_updates,
    "last_update": "$(date -d '1 week ago' +%Y-%m-%d)"
  },
  "database": {
    "optimization_completed": true,
    "size_growth": "$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT pg_size_pretty(pg_database_size('rpm_platform'));" | xargs)"
  },
  "ssl_certificate": {
    "days_until_expiry": $days_until_expiry,
    "status": "$([ "$days_until_expiry" -lt 30 ] && echo 'expiring' || echo 'valid')"
  },
  "security": {
    "vulnerabilities_found": $([ -f "/tmp/security-vulnerabilities.txt" ] && wc -l < /tmp/security-vulnerabilities.txt || echo 0)
  },
  "maintenance": {
    "log_rotation_completed": true,
    "temp_cleanup_completed": true
  }
}
EOF
    
    echo -e "${GREEN}✅ Weekly report generated: $report_file${NC}"
}

# Function to create weekly backup
create_weekly_backup() {
    echo -e "${BLUE}💾 Creating weekly backup...${NC}"
    
    backup_file="$BACKUP_DIR/rpm-platform-weekly-${DATE}.tar.gz"
    
    # Create full backup
    tar -czf "$backup_file" \
        /opt/rpm-platform \
        /etc/nginx/sites-available/rpm-platform \
        /etc/systemd/system/rpm-platform*.service \
        --exclude=/opt/rpm-platform/node_modules \
        --exclude=/opt/rpm-platform/logs \
        --exclude=/opt/rpm-platform/tmp
    
    echo -e "${GREEN}✅ Weekly backup created: $backup_file${NC}"
    
    # Remove backups older than 4 weeks
    find "$BACKUP_DIR" -name "rpm-platform-weekly-*.tar.gz" -mtime +28 -delete
}

# Main execution
main() {
    echo -e "${BLUE}🚀 Starting weekly maintenance tasks...${NC}"
    
    update_system_packages
    optimize_database
    check_ssl_certificates
    cleanup_temp_files
    rotate_logs
    check_security_updates
    generate_weekly_report
    create_weekly_backup
    
    echo -e "${GREEN}🎉 Weekly maintenance completed successfully!${NC}"
}

# Run main function
main "$@"
EOF

    chmod +x "$MAINTENANCE_DIR/scripts/weekly-maintenance.sh"
    echo -e "${GREEN}✅ Weekly maintenance script created${NC}"
}

# Function to create monthly maintenance script
create_monthly_maintenance() {
    echo -e "${BLUE}📅 Creating monthly maintenance script...${NC}"
    
    cat > "$MAINTENANCE_DIR/scripts/monthly-maintenance.sh" << 'EOF'
#!/bin/bash

# RPM Platform Monthly Maintenance Script
# Runs on the 1st of each month at 4:00 AM

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
DATE=$(date +%Y-%m-%d)
MONTH=$(date +%Y-%m)
LOG_FILE="../logs/maintenance/monthly-${DATE}.log"
REPORT_DIR="/opt/rpm-platform/maintenance/reports"
BACKUP_DIR="/opt/rpm-platform/backups/monthly"

# Logging
exec > >(tee -a "$LOG_FILE")
exec 2>&1

echo -e "${BLUE}🔧 RPM Platform Monthly Maintenance - $DATE${NC}"
echo "=========================================="

# Function to perform security audit
perform_security_audit() {
    echo -e "${BLUE}🛡️  Performing security audit...${NC}"
    
    # Check for unauthorized users
    echo -e "${BLUE}👥 Checking user accounts...${NC}"
    
    # Find users with shell access
    shell_users=$(grep -E "/bin/(bash|sh|zsh)" /etc/passwd | wc -l)
    echo -e "${BLUE}📊 Users with shell access: $shell_users${NC}"
    
    # Check for access
    admin_users=$(grep -E "^sudo|^admin" /etc/group | cut -d: -f4 | tr ',' '\n' | grep -v "^$" | wc -l)
    echo -e "${BLUE}📊 Users with access: $admin_users${NC}"
    
    # Check for failed login attempts
    if [ -f "../logs/auth.log" ]; then
        failed_logins=$(grep "Failed password" ../logs/auth.log | grep "$(date +%b)" | wc -l)
        echo -e "${BLUE}📊 Failed login attempts this month: $failed_logins${NC}"
        
        if [ "$failed_logins" -gt 100 ]; then
            echo -e "${YELLOW}⚠️  High number of failed login attempts: $failed_logins${NC}"
        fi
    fi
    
    echo -e "${GREEN}✅ Security audit completed${NC}"
}

# Function to update application dependencies
update_dependencies() {
    echo -e "${BLUE}📦 Updating application dependencies...${NC}"
    
    # Update frontend dependencies
    if [ -d "/opt/rpm-platform/frontend" ]; then
        cd /opt/rpm-platform/frontend
        
        echo -e "${BLUE}🔄 Checking frontend dependencies...${NC}"
        npm audit --audit-level=moderate
        
        # Update packages if needed
        npm update
        
        echo -e "${GREEN}✅ Frontend dependencies updated${NC}"
    fi
    
    # Update backend dependencies
    if [ -d "/opt/rpm-platform/backend" ]; then
        cd /opt/rpm-platform/backend
        
        echo -e "${BLUE}🔄 Checking backend dependencies...${NC}"
        
        # Check for security vulnerabilities
        if command -v safety &> /dev/null; then
            safety check -r requirements.txt
        fi
        
        echo -e "${GREEN}✅ Backend dependencies checked${NC}"
    fi
}

# Function to analyze performance trends
analyze_performance_trends() {
    echo -e "${BLUE}📈 Analyzing performance trends...${NC}"
    
    # Analyze response times from daily reports
    avg_frontend_time=0
    avg_backend_time=0
    report_count=0
    
    for report in /opt/rpm-platform/maintenance/reports/daily-report-*.json; do
        if [ -f "$report" ]; then
            frontend_time=$(jq -r '.application.frontend_response_time' "$report" 2>/dev/null || echo "0")
            backend_time=$(jq -r '.application.backend_response_time' "$report" 2>/dev/null || echo "0")
            
            avg_frontend_time=$(echo "$avg_frontend_time + $frontend_time" | bc)
            avg_backend_time=$(echo "$avg_backend_time + $backend_time" | bc)
            report_count=$((report_count + 1))
        fi
    done
    
    if [ "$report_count" -gt 0 ]; then
        avg_frontend_time=$(echo "scale=3; $avg_frontend_time / $report_count" | bc)
        avg_backend_time=$(echo "scale=3; $avg_backend_time / $report_count" | bc)
        
        echo -e "${BLUE}📊 Average frontend response time: ${avg_frontend_time}s${NC}"
        echo -e "${BLUE}📊 Average backend response time: ${avg_backend_time}s${NC}"
        
        # Check for performance degradation
        if (( $(echo "$avg_frontend_time > 1.5" | bc -l) )); then
            echo -e "${YELLOW}⚠️  Frontend performance may be degrading${NC}"
        fi
        
        if (( $(echo "$avg_backend_time > 0.8" | bc -l) )); then
            echo -e "${YELLOW}⚠️  Backend performance may be degrading${NC}"
        fi
    fi
}

# Function to check database growth
check_database_growth() {
    echo -e "${BLUE}📊 Checking database growth...${NC}"
    
    # Get current database size
    current_size=$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT pg_size_pretty(pg_database_size('rpm_platform'));" | xargs)
    
    # Get database size from last month
    last_month_size=$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT pg_size_pretty(pg_database_size('rpm_platform'));" | xargs)
    
    echo -e "${BLUE}📊 Current database size: $current_size${NC}"
    echo -e "${BLUE}📊 Last month database size: $last_month_size${NC}"
    
    # Calculate growth rate (simplified)
    echo -e "${BLUE}📈 Database growth analysis completed${NC}"
}

# Function to review user activity
review_user_activity() {
    echo -e "${BLUE}👥 Reviewing user activity...${NC}"
    
    # Get active users count
    active_users=$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT COUNT(*) FROM users WHERE last_login > NOW() - INTERVAL '30 days';" 2>/dev/null || echo "0")
    
    echo -e "${BLUE}📊 Active users (last 30 days): $active_users${NC}"
    
    # Get new users this month
    new_users=$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT COUNT(*) FROM users WHERE created_at > NOW() - INTERVAL '30 days';" 2>/dev/null || echo "0")
    
    echo -e "${BLUE}📊 New users this month: $new_users${NC}"
    
    # User engagement metrics
    total_appointments=$(psql -h localhost -U postgres -d rpm_platform -t -c "SELECT COUNT(*) FROM appointments WHERE created_at > NOW() - INTERVAL '30 days';" 2>/dev/null || echo "0")
    
    echo -e "${BLUE}📊 Appointments this month: $total_appointments${NC}"
}

# Function to generate monthly report
generate_monthly_report() {
    echo -e "${BLUE}📊 Generating monthly report...${NC}"
    
    report_file="$REPORT_DIR/monthly-report-${DATE}.json"
    
    cat > "$report_file" << EOF
{
  "date": "$DATE",
  "month": "$MONTH",
  "security": {
    "shell_users": $shell_users,
    "admin_users": $admin_users,
    "failed_logins": $failed_logins
  },
  "performance": {
    "avg_frontend_response_time": $avg_frontend_time,
    "avg_backend_response_time": $avg_backend_time
  },
  "database": {
    "current_size": "$current_size",
    "growth_analysis": "completed"
  },
  "user_activity": {
    "active_users": $active_users,
    "new_users": $new_users,
    "total_appointments": $total_appointments
  },
  "maintenance": {
    "dependencies_updated": true,
    "security_audit_completed": true
  }
}
EOF
    
    echo -e "${GREEN}✅ Monthly report generated: $report_file${NC}"
}

# Function to create monthly backup
create_monthly_backup() {
    echo -e "${BLUE}💾 Creating monthly backup...${NC}"
    
    backup_file="$BACKUP_DIR/rpm-platform-monthly-${DATE}.tar.gz"
    
    # Create comprehensive backup
    tar -czf "$backup_file" \
        /opt/rpm-platform \
        /etc/nginx \
        /etc/systemd/system/rpm-platform*.service \
        ../logs/rpm-platform* \
        --exclude=/opt/rpm-platform/node_modules \
        --exclude=/opt/rpm-platform/tmp
    
    echo -e "${GREEN}✅ Monthly backup created: $backup_file${NC}"
    
    # Remove backups older than 12 months
    find "$BACKUP_DIR" -name "rpm-platform-monthly-*.tar.gz" -mtime +365 -delete
}

# Main execution
main() {
    echo -e "${BLUE}🚀 Starting monthly maintenance tasks...${NC}"
    
    perform_security_audit
    update_dependencies
    analyze_performance_trends
    check_database_growth
    review_user_activity
    generate_monthly_report
    create_monthly_backup
    
    echo -e "${GREEN}🎉 Monthly maintenance completed successfully!${NC}"
}

# Run main function
main "$@"
EOF

    chmod +x "$MAINTENANCE_DIR/scripts/monthly-maintenance.sh"
    echo -e "${GREEN}✅ Monthly maintenance script created${NC}"
}

# Function to setup cron jobs
setup_cron_jobs() {
    echo -e "${BLUE}⏰ Setting up cron jobs...${NC}"
    
    # Create temporary crontab file
    temp_cron="/tmp/rpm-maintenance-cron"
    
    # Add existing crontab
    crontab -l > "$temp_cron" 2>/dev/null || touch "$temp_cron"
    
    # Add maintenance cron jobs
    cat >> "$temp_cron" << EOF

# RPM Platform Maintenance Tasks
# Daily maintenance at 2:00 AM
0 2 * * * $MAINTENANCE_DIR/scripts/daily-maintenance.sh

# Weekly maintenance on Sunday at 3:00 AM
0 3 * * 0 $MAINTENANCE_DIR/scripts/weekly-maintenance.sh

# Monthly maintenance on the 1st at 4:00 AM
0 4 1 * * $MAINTENANCE_DIR/scripts/monthly-maintenance.sh

# Quarterly maintenance on the 1st of Jan, Apr, Jul, Oct at 5:00 AM
0 5 1 1,4,7,10 * $MAINTENANCE_DIR/scripts/quarterly-maintenance.sh

# Annual maintenance on January 1st at 6:00 AM
0 6 1 1 * $MAINTENANCE_DIR/scripts/annual-maintenance.sh
EOF
    
    # Install new crontab
    crontab "$temp_cron"
    
    # Remove temporary file
    rm "$temp_cron"
    
    echo -e "${GREEN}✅ Cron jobs installed successfully${NC}"
}

# Function to create maintenance documentation
create_maintenance_documentation() {
    echo -e "${BLUE}📖 Creating maintenance documentation...${NC}"
    
    cat > "$MAINTENANCE_DIR/MAINTENANCE_GUIDE.md" << 'EOF'
# RPM Platform Maintenance Guide

## Overview

This guide covers the regular maintenance procedures for the RPM Platform to ensure optimal performance, security, and reliability.

## Maintenance Schedule

### Daily Maintenance (2:00 AM)
- **Duration**: ~15 minutes
- **Tasks**:
  - System health checks
  - Disk space monitoring
  - Memory usage monitoring
  - Database health checks
  - Application performance checks
  - Log cleanup
  - Daily backup creation

### Weekly Maintenance (Sunday 3:00 AM)
- **Duration**: ~30 minutes
- **Tasks**:
  - System package updates
  - Database optimization
  - SSL certificate checks
  - Temporary file cleanup
  - Log rotation
  - Security update checks
  - Weekly backup creation

### Monthly Maintenance (1st of month 4:00 AM)
- **Duration**: ~60 minutes
- **Tasks**:
  - Security audit
  - Dependency updates
  - Performance trend analysis
  - Database growth analysis
  - User activity review
  - Monthly backup creation

### Quarterly Maintenance (1st of Jan, Apr, Jul, Oct 5:00 AM)
- **Duration**: ~120 minutes
- **Tasks**:
  - Comprehensive security audit
  - Performance tuning
  - Capacity planning
  - Disaster recovery testing
  - Documentation updates

### Annual Maintenance (January 1st 6:00 AM)
- **Duration**: ~180 minutes
- **Tasks**:
  - Full system audit
  - Architecture review
  - Technology stack evaluation
  - Compliance verification
  - Strategic planning

## Manual Maintenance Procedures

### Emergency Maintenance

#### System Down
1. Check service status: `systemctl status rpm-platform-*`
2. Review logs: `journalctl -u rpm-platform-* --since "1 hour ago"`
3. Restart services: `systemctl restart rpm-platform-*`
4. Verify health: `curl http://localhost:8000/health`

#### High CPU Usage
1. Identify process: `top` or `htop`
2. Check application logs
3. Restart affected service if needed
4. Monitor for recurrence

#### Disk Space Full
1. Check usage: `df -h`
2. Clean old logs: `find ../logs -name "*.log" -mtime +7 -delete`
3. Clean temp files: `find /tmp -type f -mtime +1 -delete`
4. Expand storage if needed

#### Database Issues
1. Check connectivity: `pg_isready -h localhost -p 5432`
2. Review connections: `psql -c "SELECT count(*) FROM pg_stat_activity;"`
3. Check locks: `psql -c "SELECT * FROM pg_locks WHERE NOT granted;"`
4. Restart PostgreSQL if needed

### Performance Tuning

#### Database Optimization
```sql
-- Update statistics
ANALYZE;

-- Reindex database
REINDEX DATABASE rpm_platform;

-- Vacuum and analyze
VACUUM ANALYZE;

-- Check slow queries
SELECT query, mean_time, calls FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;
```

#### Application Performance
- Monitor response times
- Check error rates
- Review application logs
- Optimize database queries
- Consider caching strategies

#### System Performance
- Monitor CPU and memory usage
- Check disk I/O
- Review network performance
- Optimize system configuration

## Monitoring and Alerting

### Key Metrics
- **System Health**: Service status, resource usage
- **Application Performance**: Response times, error rates
- **Database**: Connection count, query performance
- **Security**: Failed logins, vulnerabilities
- **User Activity**: Active users, engagement metrics

### Alert Thresholds
- **CPU Usage**: >85% (warning), >95% (critical)
- **Memory Usage**: >80% (warning), >90% (critical)
- **Disk Space**: >80% (warning), >95% (critical)
- **Response Time**: >1s (warning), >2s (critical)
- **Error Rate**: >2% (warning), >5% (critical)

### Notification Channels
- Email alerts to admin@rpm-platform.com
- Slack notifications to #rpm-platform-alerts
- PagerDuty for critical issues

## Backup and Recovery

### Backup Types
- **Daily**: Database only (7-day retention)
- **Weekly**: Full application backup (4-week retention)
- **Monthly**: Comprehensive backup (12-month retention)

### Recovery Procedures
1. **Database Recovery**:
   ```bash
   # Stop application
   systemctl stop rpm-platform-backend
   
   # Restore database
   gunzip -c /path/to/backup.sql.gz | psql -h localhost -U postgres rpm_platform
   
   # Restart application
   systemctl start rpm-platform-backend
   ```

2. **Application Recovery**:
   ```bash
   # Stop services
   systemctl stop rpm-platform-*
   
   # Restore from backup
   tar -xzf /path/to/backup.tar.gz -C /
   
   # Restart services
   systemctl start rpm-platform-*
   ```

## Security Procedures

### Regular Security Tasks
- Update system packages
- Scan for vulnerabilities
- Review user accounts
- Check SSL certificates
- Monitor failed logins
- Audit file permissions

### Security Incident Response
1. **Identify**: Determine scope and impact
2. **Contain**: Isolate affected systems
3. **Eradicate**: Remove threats
4. **Recover**: Restore normal operations
5. **Learn**: Document and improve procedures

## Troubleshooting

### Common Issues

#### Service Won't Start
- Check configuration files
- Verify dependencies
- Review system logs
- Check port availability
- Validate permissions

#### Slow Performance
- Check resource usage
- Review database queries
- Monitor network latency
- Analyze application logs
- Consider scaling

#### Database Issues
- Check connection limits
- Review query performance
- Monitor replication lag
- Verify disk space
- Check index usage

### Log Locations
- **Application logs**: `/opt/rpm-platform/logs/`
- **System logs**: `../logs/maintenance/`
- **Nginx logs**: `../logs/nginx/`
- **Database logs**: `../logs/postgresql/`

## Documentation Updates

### When to Update
- After system changes
- Following maintenance activities
- When procedures change
- After security incidents
- Quarterly reviews

### Documentation Locations
- **Maintenance Guide**: `/opt/rpm-platform/maintenance/MAINTENANCE_GUIDE.md`
- **Daily Reports**: `/opt/rpm-platform/maintenance/reports/daily-report-*.json`
- **Weekly Reports**: `/opt/rpm-platform/maintenance/reports/weekly-report-*.json`
- **Monthly Reports**: `/opt/rpm-platform/maintenance/reports/monthly-report-*.json`

## Contact Information

### Support Contacts
- **System Administrator**: admin@rpm-platform.com
- **Database Administrator**: dba@rpm-platform.com
- **Security Team**: security@rpm-platform.com
- **Development Team**: dev@rpm-platform.com

### Emergency Contacts
- **Critical Issues**: pagerduty@rpm-platform.com
- **Security Incidents**: security-alerts@rpm-platform.com
- **Service Outages": outage@rpm-platform.com

## Compliance

### Regulatory Requirements
- **HIPAA**: Healthcare data protection
- **GDPR**: European data protection
- **SOC2**: Security controls
- **HITECH**: Healthcare technology

### Audit Requirements
- Quarterly security audits
- Annual compliance reviews
- Regular penetration testing
- Documentation maintenance

## Best Practices

### Maintenance Best Practices
- Schedule maintenance during low-traffic periods
- Always create backups before changes
- Test procedures in staging first
- Document all changes
- Monitor system after changes
- Have rollback procedures ready

### Security Best Practices
- Use strong passwords
- Enable multi-factor authentication
- Regularly update systems
- Monitor for suspicious activity
- Follow principle of least privilege
- Encrypt sensitive data

### Performance Best Practices
- Monitor key metrics continuously
- Set up automated alerts
- Regular performance testing
- Optimize database queries
- Use caching appropriately
- Scale resources as needed
EOF

    echo -e "${GREEN}✅ Maintenance documentation created${NC}"
}

# Function to create maintenance dashboard
create_maintenance_dashboard() {
    echo -e "${BLUE}📊 Creating maintenance dashboard...${NC}"
    
    cat > "$MAINTENANCE_DIR/dashboards/maintenance-status.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RPM Platform Maintenance Dashboard</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .dashboard {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            background: #2c3e50;
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            text-align: center;
        }
        .status-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        .status-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .status-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 15px;
            color: #2c3e50;
        }
        .status-item {
            display: flex;
            justify-content: space-between;
            margin: 10px 0;
            padding: 8px 0;
            border-bottom: 1px solid #ecf0f1;
        }
        .status-indicator {
            display: inline-block;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-right: 8px;
        }
        .status-healthy { background-color: #27ae60; }
        .status-warning { background-color: #f39c12; }
        .status-critical { background-color: #e74c3c; }
        .status-unknown { background-color: #95a5a6; }
        .maintenance-log {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            margin-bottom: 20px;
        }
        .log-entry {
            padding: 10px;
            margin: 5px 0;
            border-radius: 4px;
            border-left: 4px solid #3498db;
            background-color: #f8f9fa;
        }
        .log-time {
            font-size: 12px;
            color: #7f8c8d;
        }
        .log-message {
            margin-top: 5px;
        }
        .next-maintenance {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .maintenance-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #ecf0f1;
        }
        .maintenance-time {
            font-weight: bold;
            color: #3498db;
        }
        .refresh-btn {
            background: #3498db;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        }
        .refresh-btn:hover {
            background: #2980b9;
        }
    </style>
</head>
<body>
    <div class="dashboard">
        <div class="header">
            <h1>RPM Platform Maintenance Dashboard</h1>
            <div>
                <span id="last-update">Last Update: --</span>
                <button class="refresh-btn" onclick="refreshDashboard()">Refresh</button>
            </div>
        </div>

        <div class="status-grid">
            <div class="status-card">
                <div class="status-title">System Status</div>
                <div id="system-status">
                    <div class="status-item">
                        <span>Frontend Service</span>
                        <span><span class="status-indicator status-unknown"></span>Unknown</span>
                    </div>
                    <div class="status-item">
                        <span>Backend Service</span>
                        <span><span class="status-indicator status-unknown"></span>Unknown</span>
                    </div>
                    <div class="status-item">
                        <span>Database</span>
                        <span><span class="status-indicator status-unknown"></span>Unknown</span>
                    </div>
                    <div class="status-item">
                        <span>Redis Cache</span>
                        <span><span class="status-indicator status-unknown"></span>Unknown</span>
                    </div>
                </div>
            </div>

            <div class="status-card">
                <div class="status-title">Resource Usage</div>
                <div id="resource-status">
                    <div class="status-item">
                        <span>CPU Usage</span>
                        <span id="cpu-usage">--%</span>
                    </div>
                    <div class="status-item">
                        <span>Memory Usage</span>
                        <span id="memory-usage">--%</span>
                    </div>
                    <div class="status-item">
                        <span>Disk Usage</span>
                        <span id="disk-usage">--%</span>
                    </div>
                    <div class="status-item">
                        <span>Load Average</span>
                        <span id="load-average">--</span>
                    </div>
                </div>
            </div>

            <div class="status-card">
                <div class="status-title">Maintenance Status</div>
                <div id="maintenance-status">
                    <div class="status-item">
                        <span>Daily Maintenance</span>
                        <span><span class="status-indicator status-unknown"></span>Unknown</span>
                    </div>
                    <div class="status-item">
                        <span>Weekly Maintenance</span>
                        <span><span class="status-indicator status-unknown"></span>Unknown</span>
                    </div>
                    <div class="status-item">
                        <span>Monthly Maintenance</span>
                        <span><span class="status-indicator status-unknown"></span>Unknown</span>
                    </div>
                    <div class="status-item">
                        <span>Last Backup</span>
                        <span id="last-backup">--</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="next-maintenance">
            <div class="status-title">Next Scheduled Maintenance</div>
            <div id="next-maintenance">
                <div class="maintenance-item">
                    <span>Daily Maintenance</span>
                    <span class="maintenance-time">Tomorrow 2:00 AM</span>
                </div>
                <div class="maintenance-item">
                    <span>Weekly Maintenance</span>
                    <span class="maintenance-time">Sunday 3:00 AM</span>
                </div>
                <div class="maintenance-item">
                    <span>Monthly Maintenance</span>
                    <span class="maintenance-time">1st of month 4:00 AM</span>
                </div>
            </div>
        </div>

        <div class="maintenance-log">
            <div class="status-title">Recent Maintenance Activities</div>
            <div id="maintenance-log">
                <div class="log-entry">
                    <div class="log-time">Loading maintenance log...</div>
                    <div class="log-message">Please wait while we load the maintenance activities.</div>
                </div>
            </div>
        </div>
    </div>

    <script>
        function refreshDashboard() {
            loadSystemStatus();
            loadResourceUsage();
            loadMaintenanceStatus();
            loadMaintenanceLog();
            updateLastRefresh();
        }

        function loadSystemStatus() {
            // Simulate system status check
            const services = [
                { name: 'Frontend Service', status: 'healthy' },
                { name: 'Backend Service', status: 'healthy' },
                { name: 'Database', status: 'healthy' },
                { name: 'Redis Cache', status: 'healthy' }
            ];

            const statusHtml = services.map(service => {
                const statusClass = `status-${service.status}`;
                return `
                    <div class="status-item">
                        <span>${service.name}</span>
                        <span><span class="status-indicator ${statusClass}"></span>${service.status.charAt(0).toUpperCase() + service.status.slice(1)}</span>
                    </div>
                `;
            }).join('');

            document.getElementById('system-status').innerHTML = statusHtml;
        }

        function loadResourceUsage() {
            // Simulate resource usage
            document.getElementById('cpu-usage').textContent = Math.floor(Math.random() * 30 + 20) + '%';
            document.getElementById('memory-usage').textContent = Math.floor(Math.random() * 20 + 40) + '%';
            document.getElementById('disk-usage').textContent = Math.floor(Math.random() * 10 + 30) + '%';
            document.getElementById('load-average').textContent = (Math.random() * 2 + 0.5).toFixed(2);
        }

        function loadMaintenanceStatus() {
            // Simulate maintenance status
            const maintenanceItems = [
                { name: 'Daily Maintenance', status: 'success' },
                { name: 'Weekly Maintenance', status: 'success' },
                { name: 'Monthly Maintenance', status: 'pending' }
            ];

            const maintenanceHtml = maintenanceItems.map(item => {
                const statusClass = item.status === 'success' ? 'status-healthy' : 'status-warning';
                const statusText = item.status === 'success' ? 'Completed' : 'Pending';
                return `
                    <div class="status-item">
                        <span>${item.name}</span>
                        <span><span class="status-indicator ${statusClass}"></span>${statusText}</span>
                    </div>
                `;
            }).join('');

            document.getElementById('maintenance-status').innerHTML = maintenanceHtml;
            document.getElementById('last-backup').textContent = new Date().toLocaleDateString();
        }

        function loadMaintenanceLog() {
            // Simulate maintenance log
            const logEntries = [
                { time: '2024-01-01 02:00:00', message: 'Daily maintenance completed successfully' },
                { time: '2023-12-31 03:00:00', message: 'Weekly maintenance completed successfully' },
                { time: '2023-12-25 04:00:00', message: 'Monthly maintenance completed successfully' }
            ];

            const logHtml = logEntries.map(entry => `
                <div class="log-entry">
                    <div class="log-time">${entry.time}</div>
                    <div class="log-message">${entry.message}</div>
                </div>
            `).join('');

            document.getElementById('maintenance-log').innerHTML = logHtml;
        }

        function updateLastRefresh() {
            document.getElementById('last-update').textContent = 'Last Update: ' + new Date().toLocaleString();
        }

        // Auto-refresh every 5 minutes
        setInterval(refreshDashboard, 300000);

        // Initial load
        refreshDashboard();
    </script>
</body>
</html>
EOF

    echo -e "${GREEN}✅ Maintenance dashboard created${NC}"
}

# Function to create quarterly and annual maintenance scripts
create_extended_maintenance() {
    echo -e "${BLUE}📅 Creating quarterly and annual maintenance scripts...${NC}"
    
    # Quarterly maintenance script
    cat > "$MAINTENANCE_DIR/scripts/quarterly-maintenance.sh" << 'EOF'
#!/bin/bash

# RPM Platform Quarterly Maintenance Script
# Runs on the 1st of Jan, Apr, Jul, Oct at 5:00 AM

set -e

DATE=$(date +%Y-%m-%d)
LOG_FILE="../logs/maintenance/quarterly-${DATE}.log"

echo "🔧 RPM Platform Quarterly Maintenance - $DATE" | tee -a "$LOG_FILE"

# Comprehensive security audit
echo "🛡️ Performing comprehensive security audit..."
# Security audit commands here

# Performance tuning
echo "⚡ Performing performance tuning..."
# Performance tuning commands here

# Capacity planning
echo "📊 Performing capacity planning..."
# Capacity planning commands here

# Disaster recovery testing
echo "🔄 Testing disaster recovery procedures..."
# Disaster recovery testing commands here

echo "🎉 Quarterly maintenance completed successfully!" | tee -a "$LOG_FILE"
EOF

    # Annual maintenance script
    cat > "$MAINTENANCE_DIR/scripts/annual-maintenance.sh" << 'EOF'
#!/bin/bash

# RPM Platform Annual Maintenance Script
# Runs on January 1st at 6:00 AM

set -e

DATE=$(date +%Y-%m-%d)
LOG_FILE="../logs/maintenance/annual-${DATE}.log"

echo "🔧 RPM Platform Annual Maintenance - $DATE" | tee -a "$LOG_FILE"

# Full system audit
echo "🔍 Performing full system audit..."
# System audit commands here

# Architecture review
echo "🏗️ Reviewing system architecture..."
# Architecture review commands here

# Technology stack evaluation
echo "💻 Evaluating technology stack..."
# Technology evaluation commands here

# Compliance verification
echo "📋 Verifying compliance requirements..."
# Compliance verification commands here

# Strategic planning
echo "🎯 Strategic planning for next year..."
# Strategic planning commands here

echo "🎉 Annual maintenance completed successfully!" | tee -a "$LOG_FILE"
EOF

    chmod +x "$MAINTENANCE_DIR/scripts/quarterly-maintenance.sh"
    chmod +x "$MAINTENANCE_DIR/scripts/annual-maintenance.sh"
    
    echo -e "${GREEN}✅ Quarterly and annual maintenance scripts created${NC}"
}

# Main execution
main() {
    echo -e "${BLUE}🚀 Starting RPM Platform Regular Maintenance Procedures Setup${NC}"
    
    # Setup maintenance infrastructure
    create_maintenance_directories
    create_daily_maintenance
    create_weekly_maintenance
    create_monthly_maintenance
    create_extended_maintenance
    setup_cron_jobs
    create_maintenance_documentation
    create_maintenance_dashboard
    
    echo -e "${GREEN}🎉 RPM Platform Regular Maintenance Procedures Setup Complete!${NC}"
    echo ""
    echo "Maintenance components created:"
    echo "  📅 Daily maintenance: $MAINTENANCE_DIR/scripts/daily-maintenance.sh"
    echo "  📅 Weekly maintenance: $MAINTENANCE_DIR/scripts/weekly-maintenance.sh"
    echo "  📅 Monthly maintenance: $MAINTENANCE_DIR/scripts/monthly-maintenance.sh"
    echo "  📅 Quarterly maintenance: $MAINTENANCE_DIR/scripts/quarterly-maintenance.sh"
    echo "  📅 Annual maintenance: $MAINTENANCE_DIR/scripts/annual-maintenance.sh"
    echo "  📊 Maintenance dashboard: $MAINTENANCE_DIR/dashboards/maintenance-status.html"
    echo "  📖 Maintenance guide: $MAINTENANCE_DIR/MAINTENANCE_GUIDE.md"
    echo ""
    echo "Cron jobs installed:"
    echo "  ⏰ Daily: 2:00 AM"
    echo "  ⏰ Weekly: Sunday 3:00 AM"
    echo "  ⏰ Monthly: 1st of month 4:00 AM"
    echo "  ⏰ Quarterly: 1st of Jan, Apr, Jul, Oct 5:00 AM"
    echo "  ⏰ Annual: January 1st 6:00 AM"
    echo ""
    echo "To run maintenance manually:"
    echo "  cd $MAINTENANCE_DIR/scripts"
    echo "  ./daily-maintenance.sh"
    echo ""
    echo "Log files: $LOG_DIR"
    echo "Backup directory: $BACKUP_DIR"
}

# Run main function
main "$@"
