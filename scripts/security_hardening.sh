#!/bin/bash

# RPM Platform Security Hardening Script
# This script applies security hardening measures to the production environment

set -e  # Exit on any error

# Configuration
PROJECT_NAME="rpm-platform"
LOG_FILE="/var/log/$PROJECT_NAME/security_hardening.log"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Success message
success() {
    echo -e "${GREEN}SUCCESS: $1${NC}" | tee -a "$LOG_FILE"
}

# Warning message
warning() {
    echo -e "${YELLOW}WARNING: $1${NC}" | tee -a "$LOG_FILE"
}

# Error message
error() {
    echo -e "${RED}ERROR: $1${NC}" | tee -a "$LOG_FILE"
}

# Check if running as root
check_root() {
    if [[ $EUID -ne 0 ]]; then
        error "This script must be run as root"
        exit 1
    fi
}

# Harden system settings
harden_system() {
    log "Hardening system settings..."
    
    # Disable unused services
    systemctl disable bluetooth 2>/dev/null || warning "Bluetooth service not found"
    systemctl disable cups 2>/dev/null || warning "CUPS service not found"
    
    # Enable firewall
    if command -v ufw >/dev/null 2>&1; then
        ufw --force enable
        ufw default deny incoming
        ufw default allow outgoing
        ufw allow ssh
        ufw allow 80/tcp
        ufw allow 443/tcp
        success "Firewall configured"
    else
        warning "UFW not found, please configure firewall manually"
    fi
    
    # Harden sysctl settings
    cat >> /etc/sysctl.conf << EOF

# Security hardening settings
net.ipv4.ip_forward = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.default.send_redirects = 0
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.conf.default.accept_source_route = 0
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1
net.ipv4.icmp_echo_ignore_broadcasts = 1
net.ipv4.icmp_ignore_bogus_error_responses = 1
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1
net.ipv4.tcp_syncookies = 1

# File system security
fs.protected_hardlinks = 1
fs.protected_symlinks = 1
fs.suid_dumpable = 0
EOF
    
    sysctl -p
    success "System settings hardened"
}

# Harden SSH configuration
harden_ssh() {
    log "Hardening SSH configuration..."
    
    if [[ -f /etc/ssh/sshd_config ]]; then
        # Backup original config
        cp /etc/ssh/sshd_config /etc/ssh/sshd_config.backup.$TIMESTAMP
        
        # Apply SSH hardening
        cat > /etc/ssh/sshd_config.d/security.conf << EOF
# SSH Security Hardening
Port 22
Protocol 2
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no
ChallengeResponseAuthentication no
MaxAuthTries 3
MaxSessions 2
ClientAliveInterval 300
ClientAliveCountMax 2
X11Forwarding no
AllowTcpForwarding no
GatewayPorts no
Banner /etc/ssh/banner
EOF
        
        # Create SSH banner
        cat > /etc/ssh/banner << EOF
***************************************************************************
                            AUTHORIZED ACCESS ONLY
***************************************************************************
This system is for authorized users only. Individual use of this system
and/or network without authority from the system owner is strictly
prohibited.

Unauthorized access is a violation of state and federal, civil and
criminal laws.
***************************************************************************
EOF
        
        systemctl restart sshd
        success "SSH configuration hardened"
    else
        warning "SSH configuration not found"
    fi
}

# Harden web server configuration
harden_webserver() {
    log "Hardening web server configuration..."
    
    # Nginx hardening
    if command -v nginx >/dev/null 2>&1; then
        cat > /etc/nginx/conf.d/security.conf << EOF
# Nginx Security Configuration
server_tokens off;
more_clear_headers Server;
more_clear_headers X-Powered-By;

# Security headers
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none';" always;

# Rate limiting
limit_req_zone \$binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone \$binary_remote_addr zone=auth:10m rate=5r/s;

# Hide nginx version
server_tokens off;

# Disable unwanted methods
if (\$request_method !~ ^(GET|HEAD|POST)\$ ) {
    return 405;
}

# File upload limits
client_max_body_size 10M;
EOF
        
        nginx -t && systemctl reload nginx
        success "Nginx configuration hardened"
    else
        warning "Nginx not found"
    fi
    
    # Apache hardening (if applicable)
    if command -v apache2 >/dev/null 2>&1; then
        cat > /etc/apache2/conf-available/security.conf << EOF
# Apache Security Configuration
ServerTokens Prod
ServerSignature Off

# Security headers
Header always set X-Frame-Options "DENY"
Header always set X-Content-Type-Options "nosniff"
Header always set X-XSS-Protection "1; mode=block"
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none';"

# File upload limits
LimitRequestBody 10485760

# Disable unwanted methods
<LimitExcept GET HEAD POST>
    Require all denied
</LimitExcept>
EOF
        
        a2enconf security && systemctl reload apache2
        success "Apache configuration hardened"
    else
        warning "Apache not found"
    fi
}

# Harden database configuration
harden_database() {
    log "Hardening database configuration..."
    
    # PostgreSQL hardening
    if command -v psql >/dev/null 2>&1; then
        cat >> /etc/postgresql/*/main/postgresql.conf << EOF

# Security hardening settings
ssl = on
password_encryption = scram-sha-256
log_connections = on
log_disconnections = on
log_duration = on
log_statement = 'mod'
log_min_duration_statement = 1000
EOF
        
        systemctl restart postgresql
        success "PostgreSQL configuration hardened"
    else
        warning "PostgreSQL not found"
    fi
    
    # MySQL hardening (if applicable)
    if command -v mysql >/dev/null 2>&1; then
        cat >> /etc/mysql/mysql.conf.d/mysqld.cnf << EOF

# Security hardening settings
bind-address = 127.0.0.1
skip-show-database = 1
local-infile = 0
EOF
        
        systemctl restart mysql
        success "MySQL configuration hardened"
    else
        warning "MySQL not found"
    fi
}

# Setup log monitoring
setup_log_monitoring() {
    log "Setting up log monitoring..."
    
    # Create log monitoring directory
    mkdir -p /var/log/$PROJECT_NAME/monitoring
    
    # Setup log rotation
    cat > /etc/logrotate.d/$PROJECT_NAME << EOF
/var/log/$PROJECT_NAME/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 root root
    postrotate
        systemctl reload rsyslog
    endscript
}
EOF
    
    # Setup fail2ban for SSH
    if command -v fail2ban-client >/dev/null 2>&1; then
        cat > /etc/fail2ban/jail.local << EOF
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = ../logs/auth.log
maxretry = 3
bantime = 3600
EOF
        
        systemctl restart fail2ban
        success "Fail2ban configured"
    else
        warning "Fail2ban not found"
    fi
    
    success "Log monitoring configured"
}

# Setup intrusion detection
setup_intrusion_detection() {
    log "Setting up intrusion detection..."
    
    # Install AIDE (Advanced Intrusion Detection Environment)
    if command -v apt-get >/dev/null 2>&1; then
        apt-get update && apt-get install -y aide
    elif command -v yum >/dev/null 2>&1; then
        yum install -y aide
    fi
    
    # Initialize AIDE
    if command -v aide >/dev/null 2>&1; then
        aide --init
        mv /var/lib/aide/aide.db.new /var/lib/aide/aide.db
        
        # Setup daily AIDE check
        cat > /etc/cron.daily/aide << EOF
#!/bin/bash
/usr/bin/aide --check
EOF
        
        chmod +x /etc/cron.daily/aide
        success "AIDE intrusion detection configured"
    else
        warning "AIDE not available"
    fi
    
    # Setup rootkit detection
    if command -v rkhunter >/dev/null 2>&1; then
        rkhunter --update
        rkhunter --propupdate
        success "Rootkit hunter configured"
    else
        warning "Rootkit hunter not found"
    fi
}

# Harden file permissions
harden_permissions() {
    log "Hardening file permissions..."
    
    # Set secure permissions for critical files
    chmod 600 /etc/ssh/sshd_config
    chmod 600 /etc/ssh/ssh_host_*_key
    chmod 644 /etc/ssh/ssh_host_*.pub
    chmod 700 /root
    
    # Set secure permissions for web directories
    if [[ -d /var/www ]]; then
        find /var/www -type f -exec chmod 644 {} \;
        find /var/www -type d -exec chmod 755 {} \;
        chown -R www-data:www-data /var/www
    fi
    
    # Remove world-writable permissions
    find / -type f -perm /002 -exec chmod o-w {} \; 2>/dev/null || true
    find / -type d -perm /002 -exec chmod o-w {} \; 2>/dev/null || true
    
    success "File permissions hardened"
}

# Setup backup and recovery
setup_backup() {
    log "Setting up backup and recovery..."
    
    # Create backup directory
    mkdir -p /var/backups/$PROJECT_NAME
    
    # Setup backup script
    cat > /usr/local/bin/backup_$PROJECT_NAME.sh << EOF
#!/bin/bash

# Backup script for $PROJECT_NAME
BACKUP_DIR="/var/backups/$PROJECT_NAME"
DATE=\$(date +%Y%m%d_%H%M%S)

# Create database backup
if command -v pg_dump >/dev/null 2>&1; then
    pg_dump rpm_platform > "\$BACKUP_DIR/database_\$DATE.sql"
fi

# Create application backup
tar -czf "\$BACKUP_DIR/application_\$DATE.tar.gz" /opt/$PROJECT_NAME

# Keep only last 7 days of backups
find \$BACKUP_DIR -name "*.sql" -mtime +7 -delete
find \$BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
EOF
    
    chmod +x /usr/local/bin/backup_$PROJECT_NAME.sh
    
    # Setup daily backup cron job
    echo "0 2 * * * /usr/local/bin/backup_$PROJECT_NAME.sh" | crontab -
    
    success "Backup system configured"
}

# Generate security report
generate_report() {
    log "Generating security report..."
    
    cat > /var/log/$PROJECT_NAME/security_report_$TIMESTAMP.txt << EOF
RPM Platform Security Hardening Report
Generated: $(date)

System Information:
- OS: $(uname -a)
- Kernel: $(uname -r)
- Uptime: $(uptime -p)

Security Configuration:
- Firewall: $(ufw status | head -1)
- SSH: $(systemctl is-active sshd)
- Fail2ban: $(systemctl is-active fail2ban 2>/dev/null || echo "not installed")

Network Security:
- Listening ports: $(netstat -tuln | grep LISTEN | wc -l)
- Established connections: $(netstat -an | grep ESTABLISHED | wc -l)

File Security:
- SUID files: $(find / -type f -perm -4000 2>/dev/null | wc -l)
- SGID files: $(find / -type f -perm -2000 2>/dev/null | wc -l)
- World-writable files: $(find / -type f -perm -002 2>/dev/null | wc -l)

User Accounts:
- Total users: $(cat /etc/passwd | wc -l)
- Users with shell: $(cat /etc/passwd | grep -v "nologin\|false" | wc -l)
- Root UID 0 accounts: $(cat /etc/passwd | awk -F: '$3 == 0 {print $1}' | wc -l)

Services:
- Running services: $(systemctl list-units --type=service --state=running | wc -l)
- Failed services: $(systemctl list-units --type=service --state=failed | wc -l)

Last 10 Security Events:
$(journalctl -u sshd --since "1 hour ago" | tail -10)

Recommendations:
1. Regularly review system logs
2. Keep system updated
3. Monitor for unusual activity
4. Review user accounts regularly
5. Test backup and recovery procedures
EOF
    
    success "Security report generated"
}

# Main function
main() {
    log "Starting security hardening..."
    
    check_root
    harden_system
    harden_ssh
    harden_webserver
    harden_database
    setup_log_monitoring
    setup_intrusion_detection
    harden_permissions
    setup_backup
    generate_report
    
    success "Security hardening completed!"
    log "Security hardening completed at: $(date)"
}

# Run main function
main "$@"
