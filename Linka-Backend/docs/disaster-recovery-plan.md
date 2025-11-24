# LinkA Disaster Recovery Plan

## Overview
This document outlines the disaster recovery procedures for the LinkA marketplace platform, including database recovery, application rollback, and service restoration.

## Table of Contents
1. [Disaster Recovery Objectives](#disaster-recovery-objectives)
2. [Recovery Procedures](#recovery-procedures)
3. [Emergency Contacts](#emergency-contacts)
4. [Testing Schedule](#testing-schedule)

## Disaster Recovery Objectives

### Recovery Time Objectives (RTO)
- **Critical Systems**: 1 hour
- **Non-Critical Systems**: 4 hours
- **Full Service Restoration**: 8 hours

### Recovery Point Objectives (RPO)
- **Database**: 15 minutes (with continuous replication)
- **File Storage**: 24 hours (with daily backups)
- **Application State**: 30 minutes

## Recovery Procedures

### 1. Database Disaster Recovery

#### Complete Database Failure
```bash
# 1. Assess the situation
./scripts/database-backup.sh health

# 2. Activate disaster recovery
# Switch to backup database server

# 3. Restore from latest backup
./scripts/database-backup.sh restore /backups/linka/linka_backup_YYYYMMDD_HHMMSS.custom

# 4. Verify restoration
./scripts/database-backup.sh verify /backups/linka/linka_backup_YYYYMMDD_HHMMSS.custom

# 5. Update application configuration
# Update DB connection strings to point to restored database
```

#### Database Corruption
```bash
# 1. Stop application services
# Update application.yaml to disable database connections

# 2. Verify backup integrity
./scripts/database-backup.sh verify /backups/linka/linka_backup_YYYYMMDD_HHMMSS.custom

# 3. Restore to clean database
createdb linka_recovery
./scripts/database-backup.sh restore /backups/linka/linka_backup_YYYYMMDD_HHMMSS.custom linka_recovery

# 4. Verify data integrity
# Run integrity checks and validation queries

# 5. Switch production traffic
# Update DNS/config to point to recovered database
```

### 2. Application Rollback Procedure

#### Blue-Green Deployment Rollback
```bash
# 1. Stop new deployment traffic
# In Railway dashboard, disable traffic to new deployment

# 2. Switch to previous deployment
# In Railway dashboard, route all traffic to previous green deployment

# 3. Verify rollback
curl -f https://backend-linka.railway.app/actuator/health

# 4. Notify team
# Send notification about rollback completion
```

#### Emergency API Rollback
```bash
# 1. Identify problematic deployment
# Check logs and metrics to identify issue

# 2. Revert to previous Docker image
# Use Railway CLI or dashboard to rollback

# 3. Verify service restoration
./scripts/health-check.sh

# 4. Monitor for stability
# Watch metrics and logs for 30 minutes
```

### 3. Infrastructure Recovery

#### Complete Infrastructure Failure
```bash
# 1. Assess service status
# Check status of all components:
# - Railway deployment status
# - Database connectivity  
# - Redis connectivity
# - CDN status

# 2. Restore infrastructure
# Redeploy from last known good configuration

# 3. Restore database from backup
./scripts/database-backup.sh restore [backup-file]

# 4. Verify all services
./scripts/health-check.sh --full
```

#### Partial Service Degradation
```bash
# 1. Identify affected services
# Check health endpoints and monitoring dashboards

# 2. Isolate failing component
# Disable or route around failing service

# 3. Implement temporary workaround
# Use cached data, fallback services, etc.

# 4. Restore normal operation
# Fix and re-enable affected services
```

### 4. Data Recovery Procedures

#### User Data Loss
```bash
# 1. Identify scope of data loss
# Query database to determine affected records

# 2. Restore from backup
./scripts/database-backup.sh restore [backup-file]

# 3. Reconcile data differences
# Compare restored data with current state

# 4. Merge changes
# Apply any transactions that occurred after backup

# 5. Verify data integrity
# Run data validation scripts
```

## Emergency Contacts

### Primary On-Call
- **DevOps Lead**: [Phone] | [Email]
- **Backend Lead**: [Phone] | [Email]
- **Infrastructure Team**: [Phone] | [Email]

### Secondary Contacts
- **CTO**: [Phone] | [Email]
- **Operations Manager**: [Phone] | [Email]

### External Contacts
- **Railway Support**: support@railway.app
- **Database Provider Support**: [Provider-specific]
- **Monitoring Service**: [Service-specific]

## Testing Schedule

### Monthly Tests
- **Backup Restoration Test**: First Monday of each month
- **Disaster Recovery Drill**: Third Friday of each month

### Quarterly Tests
- **Full System Recovery**: Complete infrastructure restore
- **Cross-Team Coordination**: Test communication and procedures

### Annual Tests
- **Business Continuity Test**: End-to-end recovery from worst-case scenario
- **Documentation Update**: Review and update all procedures

## Monitoring and Alerting

### Critical Alerts
- Database connectivity loss
- Application health check failures
- Security breach indicators
- Performance degradation (>50% slow)

### Alert Escalation
1. **Immediate (0-5 min)**: PagerDuty/Slack notification
2. **5-15 min**: SMS to on-call engineer
3. **15-30 min**: Phone call to on-call engineer
4. **30+ min**: Escalate to management

## Post-Incident Procedures

### 1. Incident Report
- Timeline of events
- Root cause analysis
- Actions taken
- Lessons learned
- Preventive measures

### 2. Process Improvement
- Update runbooks
- Improve monitoring
- Enhance automation
- Conduct team training

### 3. Communication
- Internal team notification
- Customer communication (if needed)
- Stakeholder updates
- Public status page updates

## Recovery Resources

### Access Credentials
- **Railway Dashboard**: Stored in secure vault
- **Database Access**: Encrypted credentials in secrets manager
- **Monitoring Dashboards**: Read-only access for monitoring team

### Backup Locations
- **Primary**: Local filesystem `/backups/linka/`
- **Secondary**: AWS S3 bucket `s3://linka-backups/`
- **Tertiary**: Offsite backup location

### Recovery Time Estimates
- **Database Restore**: 15-30 minutes
- **Application Deployment**: 5-10 minutes  
- **Full Infrastructure**: 30-60 minutes
- **Complete Recovery**: 1-2 hours

## Maintenance Windows

### Scheduled Maintenance
- **Weekly**: Sunday 2:00-4:00 AM EAT
- **Monthly**: First Saturday 1:00-5:00 AM EAT
- **Emergency**: As needed with 15-minute notice

### Change Management
- All changes require approval from DevOps lead
- Rollback plan required for all deployments
- Testing in staging environment mandatory

This document should be reviewed and updated quarterly to ensure accuracy and completeness.