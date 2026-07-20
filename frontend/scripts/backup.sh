#!/bin/bash

# RPM Platform Backup and Disaster Recovery Script
# This script handles automated backups and disaster recovery procedures

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKUP_DIR="/opt/rpm-platform/backups"
RETENTION_DAYS=30
S3_BUCKET="rpm-platform-backups"
ENCRYPTION_KEY="${BACKUP_ENCRYPTION_KEY:-default-key}"
SLACK_WEBHOOK="${SLACK_WEBHOOK_URL:-}"

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

success() {
    echo -e "${GREEN}[SUCCESS] $1${NC}"
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

# Send notification to Slack
send_notification() {
    local message="$1"
    local status="$2"
    
    if [ -n "$SLACK_WEBHOOK" ]; then
        local color="good"
        if [ "$status" = "error" ]; then
            color="danger"
        elif [ "$status" = "warning" ]; then
            color="warning"
        fi
        
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"$message\",\"attachments\":[{\"color\":\"$color\"}]}" \
            "$SLACK_WEBHOOK" 2>/dev/null || true
    fi
}

# Create backup directory
create_backup_dir() {
    local date_dir="$BACKUP_DIR/$(date +%Y%m%d)"
    mkdir -p "$date_dir"
    echo "$date_dir"
}

# Database backup
backup_database() {
    local backup_dir="$1"
    log "Starting database backup..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_file="$backup_dir/database_$timestamp.sql"
    
    # Create database backup
    if docker-compose exec -T postgres pg_dump -U postgres rpm_platform > "$backup_file"; then
        success "Database backup created: $backup_file"
        
        # Compress backup
        gzip "$backup_file"
        backup_file="${backup_file}.gz"
        
        # Encrypt backup
        if command -v gpg &> /dev/null; then
            gpg --symmetric --cipher-algo AES256 --batch --yes --passphrase "$ENCRYPTION_KEY" "$backup_file"
            rm "$backup_file"
            backup_file="${backup_file}.gpg"
            log "Database backup encrypted: $backup_file"
        fi
        
        # Upload to S3 if AWS CLI is available
        if command -v aws &> /dev/null && [ -n "$S3_BUCKET" ]; then
            aws s3 cp "$backup_file" "s3://$S3_BUCKET/database/" --storage-class STANDARD_IA
            log "Database backup uploaded to S3: $backup_file"
        fi
        
        echo "$backup_file"
    else
        error "Database backup failed"
        send_notification "Database backup failed" "error"
        return 1
    fi
}

# Application backup
backup_application() {
    local backup_dir="$1"
    log "Starting application backup..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local app_backup_file="$backup_dir/application_$timestamp.tar.gz"
    
    # Create application backup
    tar -czf "$app_backup_file" \
        --exclude=node_modules \
        --exclude=dist \
        --exclude=.git \
        --exclude=backups \
        --exclude=logs \
        -C /opt/rpm-platform .
    
    if [ $? -eq 0 ]; then
        success "Application backup created: $app_backup_file"
        
        # Encrypt backup
        if command -v gpg &> /dev/null; then
            gpg --symmetric --cipher-algo AES256 --batch --yes --passphrase "$ENCRYPTION_KEY" "$app_backup_file"
            rm "$app_backup_file"
            app_backup_file="${app_backup_file}.gpg"
            log "Application backup encrypted: $app_backup_file"
        fi
        
        # Upload to S3 if AWS CLI is available
        if command -v aws &> /dev/null && [ -n "$S3_BUCKET" ]; then
            aws s3 cp "$app_backup_file" "s3://$S3_BUCKET/application/" --storage-class STANDARD_IA
            log "Application backup uploaded to S3: $app_backup_file"
        fi
        
        echo "$app_backup_file"
    else
        error "Application backup failed"
        send_notification "Application backup failed" "error"
        return 1
    fi
}

# Configuration backup
backup_configuration() {
    local backup_dir="$1"
    log "Starting configuration backup..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local config_backup_file="$backup_dir/configuration_$timestamp.tar.gz"
    
    # Create configuration backup
    tar -czf "$config_backup_file" \
        -C /opt/rpm-platform \
        docker-compose*.yml \
        .env* \
        nginx.conf \
        ssl/ \
        scripts/
    
    if [ $? -eq 0 ]; then
        success "Configuration backup created: $config_backup_file"
        
        # Encrypt backup
        if command -v gpg &> /dev/null; then
            gpg --symmetric --cipher-algo AES256 --batch --yes --passphrase "$ENCRYPTION_KEY" "$config_backup_file"
            rm "$config_backup_file"
            config_backup_file="${config_backup_file}.gpg"
            log "Configuration backup encrypted: $config_backup_file"
        fi
        
        # Upload to S3 if AWS CLI is available
        if command -v aws &> /dev/null && [ -n "$S3_BUCKET" ]; then
            aws s3 cp "$config_backup_file" "s3://$S3_BUCKET/configuration/" --storage-class STANDARD_IA
            log "Configuration backup uploaded to S3: $config_backup_file"
        fi
        
        echo "$config_backup_file"
    else
        error "Configuration backup failed"
        send_notification "Configuration backup failed" "error"
        return 1
    fi
}

# Verify backup integrity
verify_backup() {
    local backup_file="$1"
    log "Verifying backup integrity: $backup_file"
    
    if [[ "$backup_file" == *.gpg ]]; then
        # Decrypt and verify
        if gpg --batch --yes --passphrase "$ENCRYPTION_KEY" --output "${backup_file%.gpg}" "$backup_file"; then
            local decrypted_file="${backup_file%.gpg}"
            
            if [[ "$decrypted_file" == *.gz ]]; then
                # Test gzip integrity
                if gzip -t "$decrypted_file"; then
                    success "Backup integrity verified: $backup_file"
                    rm "$decrypted_file"
                    return 0
                else
                    error "Backup integrity check failed: $backup_file"
                    rm "$decrypted_file"
                    return 1
                fi
            else
                success "Backup integrity verified: $backup_file"
                rm "$decrypted_file"
                return 0
            fi
        else
            error "Backup decryption failed: $backup_file"
            return 1
        fi
    else
        # Verify without decryption
        if [[ "$backup_file" == *.gz ]]; then
            if gzip -t "$backup_file"; then
                success "Backup integrity verified: $backup_file"
                return 0
            else
                error "Backup integrity check failed: $backup_file"
                return 1
            fi
        else
            success "Backup integrity verified: $backup_file"
            return 0
        fi
    fi
}

# Clean up old backups
cleanup_old_backups() {
    log "Cleaning up old backups (older than $RETENTION_DAYS days)..."
    
    local deleted_count=0
    
    # Clean local backups
    find "$BACKUP_DIR" -type f -mtime +$RETENTION_DAYS -delete
    deleted_count=$((deleted_count + $(find "$BACKUP_DIR" -type f -mtime +$RETENTION_DAYS | wc -l)))
    
    # Clean S3 backups if AWS CLI is available
    if command -v aws &> /dev/null && [ -n "$S3_BUCKET" ]; then
        local cutoff_date=$(date -d "$RETENTION_DAYS days ago" +%Y%m%d)
        aws s3 ls "s3://$S3_BUCKET/" --recursive | while read -r line; do
            local file_date=$(echo "$line" | awk '{print $1}' | tr -d '-')
            local file_path=$(echo "$line" | awk '{print $4}')
            
            if [ "$file_date" -lt "$cutoff_date" ]; then
                aws s3 rm "s3://$S3_BUCKET/$file_path"
                deleted_count=$((deleted_count + 1))
            fi
        done
    fi
    
    success "Cleaned up old backups. Deleted $deleted_count files."
}

# Restore database
restore_database() {
    local backup_file="$1"
    log "Starting database restore from: $backup_file"
    
    # Stop application services
    log "Stopping application services..."
    docker-compose stop frontend backend
    
    # Decrypt backup if needed
    local restore_file="$backup_file"
    if [[ "$backup_file" == *.gpg ]]; then
        log "Decrypting backup..."
        restore_file="${backup_file%.gpg}"
        gpg --batch --yes --passphrase "$ENCRYPTION_KEY" --output "$restore_file" "$backup_file"
    fi
    
    # Decompress if needed
    if [[ "$restore_file" == *.gz ]]; then
        log "Decompressing backup..."
        gunzip -c "$restore_file" > "${restore_file%.gz}"
        restore_file="${restore_file%.gz}"
    fi
    
    # Restore database
    if docker-compose exec -T postgres psql -U postgres -c "DROP DATABASE IF EXISTS rpm_platform_temp;" && \
       docker-compose exec -T postgres psql -U postgres -c "CREATE DATABASE rpm_platform_temp;" && \
       docker-compose exec -T postgres psql -U postgres rpm_platform_temp < "$restore_file"; then
        
        # Swap databases
        docker-compose exec -T postgres psql -U postgres -c "DROP DATABASE IF EXISTS rpm_platform;"
        docker-compose exec -T postgres psql -U postgres -c "ALTER DATABASE rpm_platform_temp RENAME TO rpm_platform;"
        
        # Start services
        log "Starting application services..."
        docker-compose start frontend backend
        
        success "Database restore completed successfully"
        send_notification "Database restore completed successfully" "success"
        
        # Clean up temporary files
        rm -f "$restore_file" "${restore_file%.gz}"
        
        return 0
    else
        error "Database restore failed"
        send_notification "Database restore failed" "error"
        
        # Clean up temporary files
        rm -f "$restore_file" "${restore_file%.gz}"
        
        # Try to start services
        docker-compose start frontend backend
        
        return 1
    fi
}

# Restore application
restore_application() {
    local backup_file="$1"
    log "Starting application restore from: $backup_file"
    
    # Stop application services
    log "Stopping application services..."
    docker-compose down
    
    # Decrypt backup if needed
    local restore_file="$backup_file"
    if [[ "$backup_file" == *.gpg ]]; then
        log "Decrypting backup..."
        restore_file="${backup_file%.gpg}"
        gpg --batch --yes --passphrase "$ENCRYPTION_KEY" --output "$restore_file" "$backup_file"
    fi
    
    # Restore application files
    if tar -xzf "$restore_file" -C /opt/rpm-platform; then
        success "Application restore completed successfully"
        send_notification "Application restore completed successfully" "success"
        
        # Start services
        log "Starting application services..."
        docker-compose up -d
        
        # Clean up temporary files
        rm -f "$restore_file"
        
        return 0
    else
        error "Application restore failed"
        send_notification "Application restore failed" "error"
        
        # Clean up temporary files
        rm -f "$restore_file"
        
        return 1
    fi
}

# List available backups
list_backups() {
    log "Available backups:"
    
    echo "Local backups:"
    find "$BACKUP_DIR" -type f -exec ls -lh {} \; | sort -k 9
    
    if command -v aws &> /dev/null && [ -n "$S3_BUCKET" ]; then
        echo ""
        echo "S3 backups:"
        aws s3 ls "s3://$S3_BUCKET/" --recursive --human-readable
    fi
}

# Disaster recovery test
test_disaster_recovery() {
    log "Starting disaster recovery test..."
    
    local test_backup_dir=$(create_backup_dir)
    local test_db_backup
    local test_app_backup
    
    # Create test backups
    test_db_backup=$(backup_database "$test_backup_dir")
    test_app_backup=$(backup_application "$test_backup_dir")
    
    if [ -n "$test_db_backup" ] && [ -n "$test_app_backup" ]; then
        # Verify backups
        if verify_backup "$test_db_backup" && verify_backup "$test_app_backup"; then
            success "Disaster recovery test passed"
            send_notification "Disaster recovery test passed" "success"
            
            # Clean up test backups
            rm -rf "$test_backup_dir"
            
            return 0
        else
            error "Disaster recovery test failed - backup verification"
            send_notification "Disaster recovery test failed" "error"
            return 1
        fi
    else
        error "Disaster recovery test failed - backup creation"
        send_notification "Disaster recovery test failed" "error"
        return 1
    fi
}

# Show usage
usage() {
    echo "Usage: $0 [command] [options]"
    echo ""
    echo "Commands:"
    echo "  backup                    Create full backup (database, application, configuration)"
    echo "  backup-db                 Backup database only"
    echo "  backup-app                Backup application only"
    echo "  backup-config             Backup configuration only"
    echo "  restore <backup_file>     Restore from backup file"
    echo "  restore-db <backup_file>  Restore database only"
    echo "  restore-app <backup_file> Restore application only"
    echo "  list                      List available backups"
    echo "  test                      Run disaster recovery test"
    echo "  cleanup                   Clean up old backups"
    echo ""
    echo "Options:"
    echo "  --retention-days <days>   Set retention period (default: 30)"
    echo "  --s3-bucket <bucket>      Set S3 bucket for cloud storage"
    echo "  --encryption-key <key>    Set encryption key"
    echo ""
    echo "Examples:"
    echo "  $0 backup                 # Full backup"
    echo "  $0 restore /path/to/backup # Restore from backup"
    echo "  $0 test                   # Test disaster recovery"
    echo "  $0 cleanup                # Clean old backups"
}

# Main function
main() {
    local command="${1:-}"
    
    case "$command" in
        "backup")
            log "Starting full backup..."
            local backup_dir=$(create_backup_dir)
            local db_backup=$(backup_database "$backup_dir")
            local app_backup=$(backup_application "$backup_dir")
            local config_backup=$(backup_configuration "$backup_dir")
            
            if [ -n "$db_backup" ] && [ -n "$app_backup" ] && [ -n "$config_backup" ]; then
                success "Full backup completed successfully"
                send_notification "Full backup completed successfully" "success"
                cleanup_old_backups
            else
                error "Full backup failed"
                exit 1
            fi
            ;;
        "backup-db")
            local backup_dir=$(create_backup_dir)
            backup_database "$backup_dir"
            ;;
        "backup-app")
            local backup_dir=$(create_backup_dir)
            backup_application "$backup_dir"
            ;;
        "backup-config")
            local backup_dir=$(create_backup_dir)
            backup_configuration "$backup_dir"
            ;;
        "restore")
            if [ -z "$2" ]; then
                error "Backup file required for restore"
                usage
                exit 1
            fi
            restore_database "$2"
            restore_application "$2"
            ;;
        "restore-db")
            if [ -z "$2" ]; then
                error "Backup file required for database restore"
                usage
                exit 1
            fi
            restore_database "$2"
            ;;
        "restore-app")
            if [ -z "$2" ]; then
                error "Backup file required for application restore"
                usage
                exit 1
            fi
            restore_application "$2"
            ;;
        "list")
            list_backups
            ;;
        "test")
            test_disaster_recovery
            ;;
        "cleanup")
            cleanup_old_backups
            ;;
        "help" | "-h" | "--help")
            usage
            ;;
        *)
            error "Unknown command: $command"
            usage
            exit 1
            ;;
    esac
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --retention-days)
            RETENTION_DAYS="$2"
            shift 2
            ;;
        --s3-bucket)
            S3_BUCKET="$2"
            shift 2
            ;;
        --encryption-key)
            ENCRYPTION_KEY="$2"
            shift 2
            ;;
        *)
            break
            ;;
    esac
done

# Run main function
main "$@"
