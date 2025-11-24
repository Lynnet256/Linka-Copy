#!/bin/bash

# LinkA Database Backup and Recovery Script
# This script handles automated database backups and disaster recovery procedures

set -e

# Configuration
BACKUP_DIR="/backups/linka"
LOG_FILE="/var/log/linka-backup.log"
RETENTION_DAYS=7
S3_BUCKET="${AWS_S3_BUCKET:-linka-backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Database configuration (will be loaded from environment variables)
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-linka_db}"
DB_USER="${DB_USER:-linka_user}"
DB_PASSWORD="${DB_PASSWORD}"

# Function to log messages
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Function to check if database is accessible
check_database() {
    log "Checking database connectivity..."
    
    if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" > /dev/null 2>&1; then
        log "ERROR: Cannot connect to database"
        return 1
    fi
    
    log "Database connection successful"
    return 0
}

# Function to create backup
create_backup() {
    local backup_name="linka_backup_${TIMESTAMP}.sql"
    local backup_path="${BACKUP_DIR}/${backup_name}"
    local compressed_backup="${backup_path}.gz"
    
    log "Starting backup: $backup_name"
    
    # Create backup directory if it doesn't exist
    mkdir -p "$BACKUP_DIR"
    
    # Create database backup
    PGPASSWORD="$DB_PASSWORD" pg_dump \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$DB_NAME" \
        --verbose \
        --no-password \
        --format=custom \
        --compress=9 \
        --file="$backup_path.custom"
    
    if [ $? -eq 0 ]; then
        log "Backup created successfully: $backup_path.custom"
        
        # Also create SQL dump for easier restoration
        PGPASSWORD="$DB_PASSWORD" pg_dump \
            -h "$DB_HOST" \
            -p "$DB_PORT" \
            -U "$DB_USER" \
            -d "$DB_NAME" \
            --verbose \
            --no-password \
            > "$backup_path"
        
        # Compress SQL dump
        gzip "$backup_path"
        
        # Upload to S3 if configured
        if [ -n "$AWS_ACCESS_KEY_ID" ] && [ -n "$AWS_SECRET_ACCESS_KEY" ]; then
            upload_to_s3 "$compressed_backup"
        fi
        
        # Verify backup integrity
        verify_backup "$backup_path.custom"
        
        return 0
    else
        log "ERROR: Backup failed"
        return 1
    fi
}

# Function to upload backup to S3
upload_to_s3() {
    local backup_file="$1"
    local s3_key="backups/$(basename "$backup_file")"
    
    log "Uploading backup to S3: s3://${S3_BUCKET}/${s3_key}"
    
    aws s3 cp "$backup_file" "s3://${S3_BUCKET}/${s3_key}" --storage-class STANDARD_IA
    
    if [ $? -eq 0 ]; then
        log "Backup uploaded to S3 successfully"
    else
        log "ERROR: Failed to upload backup to S3"
    fi
}

# Function to verify backup integrity
verify_backup() {
    local backup_file="$1"
    
    log "Verifying backup integrity: $backup_file"
    
    # Verify custom format backup
    if pg_restore --list "$backup_file" > /dev/null 2>&1; then
        log "Backup integrity check passed"
        return 0
    else
        log "ERROR: Backup integrity check failed"
        return 1
    fi
}

# Function to restore from backup
restore_backup() {
    local backup_file="$1"
    local target_db="${2:-$DB_NAME}"
    
    log "Starting restoration from: $backup_file"
    
    # Create a new database for restoration testing if specified
    if [ "$target_db" != "$DB_NAME" ]; then
        log "Creating temporary database for restoration: $target_db"
        createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$target_db" 2>/dev/null || true
    fi
    
    # Restore backup
    PGPASSWORD="$DB_PASSWORD" pg_restore \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$target_db" \
        --verbose \
        --clean \
        --if-exists \
        --no-password \
        "$backup_file"
    
    if [ $? -eq 0 ]; then
        log "Database restoration completed successfully"
        
        # Verify restoration
        if verify_restoration "$target_db"; then
            log "Restoration verification passed"
            return 0
        else
            log "ERROR: Restoration verification failed"
            return 1
        fi
    else
        log "ERROR: Database restoration failed"
        return 1
    fi
}

# Function to verify restoration
verify_restoration() {
    local target_db="$1"
    
    log "Verifying restoration of database: $target_db"
    
    # Check if tables exist
    local table_count=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$target_db" -t -c "SELECT count(*) FROM information_schema.tables WHERE table_schema='public';" 2>/dev/null | tr -d ' ')
    
    if [ "$table_count" -gt 0 ]; then
        log "Restoration verification successful - found $table_count tables"
        return 0
    else
        log "ERROR: Restoration verification failed - no tables found"
        return 1
    fi
}

# Function to list available backups
list_backups() {
    log "Available backups:"
    
    if [ -d "$BACKUP_DIR" ]; then
        ls -la "$BACKUP_DIR"/*.custom 2>/dev/null | while read -r line; do
            log "$line"
        done
    else
        log "No backup directory found"
    fi
    
    # List S3 backups if configured
    if [ -n "$AWS_ACCESS_KEY_ID" ] && [ -n "$AWS_SECRET_ACCESS_KEY" ]; then
        log "S3 backups:"
        aws s3 ls "s3://${S3_BUCKET}/backups/" 2>/dev/null | while read -r line; do
            log "$line"
        done
    fi
}

# Function to cleanup old backups
cleanup_backups() {
    log "Cleaning up backups older than $RETENTION_DAYS days"
    
    # Local cleanup
    if [ -d "$BACKUP_DIR" ]; then
        find "$BACKUP_DIR" -name "*.custom" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true
        find "$BACKUP_DIR" -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true
        log "Local backup cleanup completed"
    fi
    
    # S3 cleanup if configured
    if [ -n "$AWS_ACCESS_KEY_ID" ] && [ -n "$AWS_SECRET_ACCESS_KEY" ]; then
        # Note: S3 doesn't have direct age-based deletion via CLI
        # This would need to be implemented with lifecycle policies
        log "S3 cleanup requires lifecycle policies configuration"
    fi
}

# Function to run health check
health_check() {
    log "Running database health check"
    
    # Check database connectivity
    if ! check_database; then
        log "ERROR: Database health check failed"
        return 1
    fi
    
    # Check disk space
    local disk_usage=$(df "$BACKUP_DIR" | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ "$disk_usage" -gt 90 ]; then
        log "WARNING: Disk usage is ${disk_usage}%"
        return 1
    fi
    
    # Check recent backups
    local recent_backup=$(find "$BACKUP_DIR" -name "*.custom" -mtime -1 2>/dev/null | wc -l)
    if [ "$recent_backup" -eq 0 ]; then
        log "WARNING: No recent backups found"
        return 1
    fi
    
    log "Database health check passed"
    return 0
}

# Function to send notification
send_notification() {
    local status="$1"
    local message="$2"
    
    # Send to Slack if webhook is configured
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        local payload=$(cat <<EOF
{
  "text": "LinkA Database Backup - $status",
  "attachments": [
    {
      "color": "$([ "$status" = "SUCCESS" ] && echo "good" || echo "danger")",
      "fields": [
        {
          "title": "Status",
          "value": "$status",
          "short": true
        },
        {
          "title": "Timestamp",
          "value": "$(date)",
          "short": true
        }
      ],
      "text": "$message"
    }
  ]
}
EOF
)
        curl -X POST -H 'Content-type: application/json' --data "$payload" "$SLACK_WEBHOOK_URL" 2>/dev/null || true
    fi
    
    # Send email if configured
    if [ -n "$EMAIL_RECIPIENTS" ]; then
        echo "$message" | mail -s "LinkA Database Backup - $status" "$EMAIL_RECIPIENTS" 2>/dev/null || true
    fi
}

# Main script logic
main() {
    local command="${1:-backup}"
    
    case "$command" in
        "backup")
            log "Starting automated backup process"
            if create_backup; then
                send_notification "SUCCESS" "Database backup completed successfully"
                cleanup_backups
            else
                send_notification "FAILED" "Database backup failed"
                exit 1
            fi
            ;;
        "restore")
            local backup_file="$2"
            if [ -z "$backup_file" ]; then
                log "ERROR: Please specify backup file for restoration"
                exit 1
            fi
            if restore_backup "$backup_file"; then
                send_notification "SUCCESS" "Database restoration completed from $backup_file"
            else
                send_notification "FAILED" "Database restoration failed from $backup_file"
                exit 1
            fi
            ;;
        "list")
            list_backups
            ;;
        "verify")
            local backup_file="$2"
            if [ -z "$backup_file" ]; then
                log "ERROR: Please specify backup file for verification"
                exit 1
            fi
            verify_backup "$backup_file"
            ;;
        "health")
            health_check
            ;;
        "cleanup")
            cleanup_backups
            ;;
        *)
            echo "Usage: $0 {backup|restore|list|verify|health|cleanup}"
            echo "  backup    - Create a new backup"
            echo "  restore   - Restore from backup (requires file path)"
            echo "  list      - List available backups"
            echo "  verify    - Verify backup integrity (requires file path)"
            echo "  health    - Run database health check"
            echo "  cleanup   - Clean up old backups"
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"