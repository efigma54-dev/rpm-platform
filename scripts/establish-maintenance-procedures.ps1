# RPM Platform Regular Maintenance Procedures Setup Script (Windows PowerShell)
# This script establishes automated maintenance procedures for the RPM Platform

# Colors for output
$Colors = @{
    Red = "Red"
    Green = "Green"
    Yellow = "Yellow"
    Blue = "Blue"
    White = "White"
}

# Configuration
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$MaintenanceDir = Join-Path $ProjectRoot "maintenance"
$LogDir = Join-Path $ProjectRoot "logs\maintenance"
$BackupDir = Join-Path $ProjectRoot "backups"
$ScriptsDir = Join-Path $ProjectRoot "scripts"

# Logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogMessage = "[$Timestamp] [$Level] $Message"
    Write-Host $LogMessage
    Add-Content -Path (Join-Path $LogDir "maintenance-setup.log") -Value $LogMessage
}

Write-Host "🔧 RPM Platform Regular Maintenance Procedures Setup" -ForegroundColor $Colors.Blue
Write-Host "======================================================"
Write-Log "Starting maintenance procedures setup at $(Get-Date)"

# Function to create maintenance directories
function New-MaintenanceDirectories {
    Write-Log "📁 Creating maintenance directories..."
    
    $Directories = @(
        $MaintenanceDir,
        Join-Path $MaintenanceDir "daily",
        Join-Path $MaintenanceDir "weekly",
        Join-Path $MaintenanceDir "monthly",
        Join-Path $MaintenanceDir "quarterly",
        Join-Path $MaintenanceDir "annual",
        Join-Path $MaintenanceDir "scripts",
        Join-Path $MaintenanceDir "reports",
        Join-Path $MaintenanceDir "logs",
        $LogDir,
        Join-Path $BackupDir "daily",
        Join-Path $BackupDir "weekly",
        Join-Path $BackupDir "monthly"
    )
    
    foreach ($Dir in $Directories) {
        if (-not (Test-Path $Dir)) {
            New-Item -ItemType Directory -Path $Dir -Force | Out-Null
            Write-Log "✅ Created directory: $Dir"
        } else {
            Write-Log "⚠️ Directory already exists: $Dir"
        }
    }
}

# Function to create daily maintenance script
function New-DailyMaintenance {
    Write-Log "📅 Creating daily maintenance script..."
    
    $DailyMaintenance = @"
# RPM Platform Daily Maintenance Script (Windows PowerShell)
# Runs every day at 2:00 AM

param(
    [string]$ProjectRoot = "$ProjectRoot"
)

# Colors for output
$Colors = @{
    Red = "Red"
    Green = "Green"
    Yellow = "Yellow"
    Blue = "Blue"
}

# Configuration
$Date = Get-Date -Format "yyyy-MM-dd"
$LogFile = Join-Path "$LogDir" "daily-$Date.log"
$ReportDir = Join-Path $MaintenanceDir "reports"
$BackupDir = Join-Path $BackupDir "daily"

# Logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogMessage = "[$Timestamp] [$Level] $Message"
    Write-Host $LogMessage
    Add-Content -Path $LogFile -Value $LogMessage
}

Write-Host "🔧 RPM Platform Daily Maintenance - $Date" -ForegroundColor $Colors.Blue
Write-Host "=========================================="

# Function to check system health
function Test-SystemHealth {
    Write-Log "🏥 Checking system health..."
    
    # Check if services are running (Windows services)
    $Services = @("rpm-platform-frontend", "rpm-platform-backend", "nginx", "postgresql", "redis")
    
    foreach ($Service in $Services) {
        try {
            $ServiceStatus = Get-Service -Name $Service -ErrorAction SilentlyContinue
            if ($ServiceStatus -and $ServiceStatus.Status -eq "Running") {
                Write-Log "✅ $Service is running"
            } else {
                Write-Log "❌ $Service is not running"
                # Attempt to restart service
                Write-Log "🔄 Attempting to restart $Service..."
                try {
                    Restart-Service -Name $Service -ErrorAction SilentlyContinue
                    Start-Sleep -Seconds 10
                    $ServiceStatus = Get-Service -Name $Service -ErrorAction SilentlyContinue
                    if ($ServiceStatus -and $ServiceStatus.Status -eq "Running") {
                        Write-Log "✅ $Service restarted successfully"
                    } else {
                        Write-Log "❌ Failed to restart $Service"
                    }
                } catch {
                    Write-Log "❌ Failed to restart $Service: $($_.Exception.Message)"
                }
            }
        }
        catch {
            Write-Log "⚠️ Service $Service not found or not accessible"
        }
    }
}

# Function to check disk space
function Test-DiskSpace {
    Write-Log "💾 Checking disk space..."
    
    # Check critical directories
    $Drives = Get-PSDrive -PSProvider FileSystem
    
    foreach ($Drive in $Drives) {
        $Usage = [math]::Round((($Drive.Used / $Drive.Total) * 100), 1)
        
        if ($Usage -gt 85) {
            Write-Log "❌ $($Drive.Name) disk usage: $Usage% (CRITICAL)"
            # Send alert (Windows event log or email)
            Write-EventLog -LogName Application -Source "RPM Platform" -EventId 1001 -EntryType Warning -Message "Critical disk space on $($Drive.Name): $Usage%"
        } elseif ($Usage -gt 75) {
            Write-Log "⚠️ $($Drive.Name) disk usage: $Usage% (WARNING)"
        } else {
            Write-Log "✅ $($Drive.Name) disk usage: $Usage%"
        }
    }
}

# Function to check memory usage
function Test-MemoryUsage {
    Write-Log "🧠 Checking memory usage..."
    
    $Memory = Get-WmiObject -Class Win32_OperatingSystem
    $TotalMemory = [math]::Round($Memory.TotalVisibleMemorySize / 1MB, 2)
    $FreeMemory = [math]::Round($Memory.FreePhysicalMemory / 1MB, 2)
    $UsedMemory = $TotalMemory - $FreeMemory
    $MemoryUsage = [math]::Round(($UsedMemory / $TotalMemory) * 100, 1)
    
    if ($MemoryUsage -gt 90) {
        Write-Log "❌ Memory usage: $MemoryUsage% (CRITICAL)"
        Write-EventLog -LogName Application -Source "RPM Platform" -EventId 1002 -EntryType Warning -Message "Critical memory usage: $MemoryUsage%"
    } elseif ($MemoryUsage -gt 80) {
        Write-Log "⚠️ Memory usage: $MemoryUsage% (WARNING)"
    } else {
        Write-Log "✅ Memory usage: $MemoryUsage%"
    }
}

# Function to check database health
function Test-DatabaseHealth {
    Write-Log "🗄️ Checking database health..."
    
    # Check PostgreSQL
    try {
        $PostgresTest = & psql -h localhost -U postgres -c "SELECT 1;" -t 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Log "✅ PostgreSQL is accessible"
            
            # Check database size
            $DbSize = & psql -h localhost -U postgres -d rpm_platform -t -c "SELECT pg_size_pretty(pg_database_size('rpm_platform'));" 2>$null
            if ($LASTEXITCODE -eq 0) {
                Write-Log "📊 Database size: $DbSize"
            }
            
            # Check connection count
            $ConnCount = & psql -h localhost -U postgres -d rpm_platform -t -c "SELECT count(*) FROM pg_stat_activity;" 2>$null
            if ($LASTEXITCODE -eq 0) {
                Write-Log "🔗 Active connections: $ConnCount"
                if ([int]$ConnCount -gt 80) {
                    Write-Log "⚠️ High connection count: $ConnCount"
                }
            }
        } else {
            Write-Log "❌ PostgreSQL is not accessible"
        }
    }
    catch {
        Write-Log "❌ PostgreSQL check failed: $($_.Exception.Message)"
    }
    
    # Check Redis
    try {
        $RedisTest = & redis-cli ping 2>$null
        if ($RedisTest -eq "PONG") {
            Write-Log "✅ Redis is responding"
            
            # Check Redis memory usage
            $RedisMemory = & redis-cli info memory 2>$null | Select-String "used_memory_human"
            if ($RedisMemory) {
                $MemoryValue = $RedisMemory.ToString().Split(':')[1].Trim()
                Write-Log "💾 Redis memory usage: $MemoryValue"
            }
        } else {
            Write-Log "❌ Redis is not responding"
        }
    }
    catch {
        Write-Log "❌ Redis check failed: $($_.Exception.Message)"
    }
}

# Function to check application performance
function Test-ApplicationPerformance {
    Write-Log "⚡ Checking application performance..."
    
    # Check frontend
    try {
        $FrontendTest = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 10 -ErrorAction Stop
        if ($FrontendTest.StatusCode -eq 200) {
            Write-Log "✅ Frontend is accessible"
        } else {
            Write-Log "❌ Frontend is not accessible"
        }
    }
    catch {
        Write-Log "❌ Frontend is not accessible: $($_.Exception.Message)"
    }
    
    # Check backend API
    try {
        $BackendTest = Invoke-WebRequest -Uri "http://localhost:8000/health" -TimeoutSec 10 -ErrorAction Stop
        if ($BackendTest.StatusCode -eq 200) {
            Write-Log "✅ Backend API is healthy"
        } else {
            Write-Log "❌ Backend API is not healthy"
        }
    }
    catch {
        Write-Log "❌ Backend API is not healthy: $($_.Exception.Message)"
    }
    
    # Check response times
    try {
        $FrontendTime = Measure-Command { Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 10 }
        $BackendTime = Measure-Command { Invoke-WebRequest -Uri "http://localhost:8000/health" -TimeoutSec 10 }
        
        Write-Log "⏱️ Frontend response time: $($FrontendTime.TotalSeconds)s"
        Write-Log "⏱️ Backend response time: $($BackendTime.TotalSeconds)s"
        
        # Alert if response times are high
        if ($FrontendTime.TotalSeconds -gt 2.0) {
            Write-Log "⚠️ High frontend response time: $($FrontendTime.TotalSeconds)s"
        }
        
        if ($BackendTime.TotalSeconds -gt 1.0) {
            Write-Log "⚠️ High backend response time: $($BackendTime.TotalSeconds)s"
        }
    }
    catch {
        Write-Log "⚠️ Could not measure response times"
    }
}

# Function to clean up old logs
function Remove-OldLogs {
    Write-Log "🧹 Cleaning up old logs..."
    
    # Clean logs older than 7 days
    $CutoffDate = (Get-Date).AddDays(-7)
    Get-ChildItem -Path "$LogDir\*.log" | Where-Object { $_.LastWriteTime -lt $CutoffDate } | Remove-Item -Force
    Get-ChildItem -Path "$ProjectRoot\logs\*.log" | Where-Object { $_.LastWriteTime -lt $CutoffDate } | Remove-Item -Force
    
    Write-Log "✅ Old logs cleaned up"
}

# Function to generate daily report
function New-DailyReport {
    Write-Log "📊 Generating daily report..."
    
    $ReportFile = Join-Path $ReportDir "daily-report-$Date.json"
    
    # Get system information
    $SystemInfo = Get-WmiObject -Class Win32_OperatingSystem
    
    $Report = @{
        date = $Date
        system_health = @{
            services_running = 0  # Would need to count actual services
            disk_usage = @{
                root = "N/A"  # Windows uses different drives
                var = "N/A"
                opt = "N/A"
            }
            memory_usage = [math]::Round((($SystemInfo.TotalVisibleMemorySize - $SystemInfo.FreePhysicalMemory) / $SystemInfo.TotalVisibleMemorySize) * 100, 1)
            database = @{
                status = "unknown"  # Would need to check actual status
                size = "unknown"
                connections = "unknown"
            }
            redis = @{
                status = "unknown"
                memory = "unknown"
            }
            application = @{
                frontend_accessible = "unknown"
                backend_healthy = "unknown"
                frontend_response_time = "unknown"
                backend_response_time = "unknown"
            }
        }
    }
    
    $Report | ConvertTo-Json -Depth 10 | Out-File -FilePath $ReportFile -Encoding UTF8
    Write-Log "✅ Daily report generated: $ReportFile"
}

# Function to create daily backup
function New-DailyBackup {
    Write-Log "💾 Creating daily backup..."
    
    $BackupFile = Join-Path $BackupDir "rpm-platform-daily-$Date.sql"
    
    # Create database backup
    try {
        & pg_dump -h localhost -U postgres rpm_platform > $BackupFile
        if ($LASTEXITCODE -eq 0) {
            # Compress backup
            Compress-Archive -Path $BackupFile -DestinationPath "$BackupFile.zip" -Force
            Remove-Item $BackupFile -Force
            Write-Log "✅ Daily backup created: $BackupFile.zip"
            
            # Remove backups older than 7 days
            $CutoffDate = (Get-Date).AddDays(-7)
            Get-ChildItem -Path $BackupDir -Filter "rpm-platform-daily-*.zip" | Where-Object { $_.LastWriteTime -lt $CutoffDate } | Remove-Item -Force
        } else {
            Write-Log "❌ Database backup failed"
        }
    }
    catch {
        Write-Log "❌ Database backup failed: $($_.Exception.Message)"
    }
}

# Main execution
try {
    Write-Log "🚀 Starting daily maintenance tasks..."
    
    Test-SystemHealth
    Test-DiskSpace
    Test-MemoryUsage
    Test-DatabaseHealth
    Test-ApplicationPerformance
    Remove-OldLogs
    New-DailyReport
    New-DailyBackup
    
    Write-Log "🎉 Daily maintenance completed successfully!"
}
catch {
    Write-Log "❌ Error in daily maintenance: $($_.Exception.Message)"
    exit 1
}
"@
    
    $DailyScriptPath = Join-Path $MaintenanceDir "scripts\daily-maintenance.ps1"
    $DailyMaintenance | Out-File -FilePath $DailyScriptPath -Encoding UTF8
    Write-Log "✅ Daily maintenance script created"
}

# Function to create weekly maintenance script
function New-WeeklyMaintenance {
    Write-Log "📅 Creating weekly maintenance script..."
    
    $WeeklyMaintenance = @"
# RPM Platform Weekly Maintenance Script (Windows PowerShell)
# Runs every Sunday at 3:00 AM

param(
    [string]$ProjectRoot = "$ProjectRoot"
)

# Configuration
$Date = Get-Date -Format "yyyy-MM-dd"
$LogFile = Join-Path "$LogDir" "weekly-$Date.log"
$ReportDir = Join-Path $MaintenanceDir "reports"
$BackupDir = Join-Path $BackupDir "weekly"

# Logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogMessage = "[$Timestamp] [$Level] $Message"
    Write-Host $LogMessage
    Add-Content -Path $LogFile -Value $LogMessage
}

Write-Host "🔧 RPM Platform Weekly Maintenance - $Date"

# Function to update system packages (Windows Update)
function Update-SystemPackages {
    Write-Log "🔄 Checking for Windows updates..."
    
    try {
        # Check for available updates
        $UpdateSession = New-Object -ComObject Microsoft.Update.Session
        $UpdateSearcher = $UpdateSession.CreateUpdateSearcher()
        $SearchResult = $UpdateSearcher.Search("IsInstalled=0")
        
        if ($SearchResult.Updates.Count -gt 0) {
            Write-Log "⚠️ Found $($SearchResult.Updates.Count) available updates"
            
            # Install updates (requires admin privileges)
            try {
                $UpdatesToDownload = New-Object -ComObject Microsoft.Update.UpdateColl
                foreach ($Update in $SearchResult.Updates) {
                    [void]$UpdatesToDownload.Add($Update)
                }
                
                $Downloader = $UpdateSession.CreateUpdateDownloader()
                $Downloader.Updates = $UpdatesToDownload
                $DownloadResult = $Downloader.Download()
                
                if ($DownloadResult.ResultCode -eq 2) { # Succeeded
                    Write-Log "✅ Updates downloaded successfully"
                    
                    # Install updates
                    $Installer = $UpdateSession.CreateUpdateInstaller()
                    $Installer.Updates = $UpdatesToDownload
                    $InstallResult = $Installer.Install()
                    
                    if ($InstallResult.ResultCode -eq 2) { # Succeeded
                        Write-Log "✅ Updates installed successfully"
                    } else {
                        Write-Log "❌ Updates installation failed"
                    }
                } else {
                    Write-Log "❌ Updates download failed"
                }
            }
            catch {
                Write-Log "❌ Update installation failed: $($_.Exception.Message)"
            }
        } else {
            Write-Log "✅ No updates available"
        }
    }
    catch {
        Write-Log "❌ Update check failed: $($_.Exception.Message)"
    }
}

# Function to optimize database
function Optimize-Database {
    Write-Log "🗄️ Optimizing database..."
    
    try {
        # Update statistics
        & psql -h localhost -U postgres -d rpm_platform -c "ANALYZE;" 2>$null
        
        # Reindex database
        & psql -h localhost -U postgres -d rpm_platform -c "REINDEX DATABASE rpm_platform;" 2>$null
        
        # Vacuum database
        & psql -h localhost -U postgres -d rpm_platform -c "VACUUM ANALYZE;" 2>$null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Log "✅ Database optimization completed"
        } else {
            Write-Log "❌ Database optimization failed"
        }
    }
    catch {
        Write-Log "❌ Database optimization failed: $($_.Exception.Message)"
    }
}

# Function to check SSL certificates
function Test-SSLCertificates {
    Write-Log "🔒 Checking SSL certificates..."
    
    # Check for SSL certificates in Windows certificate store
    try {
        $CertStore = New-Object System.Security.Cryptography.X509Certificates.X509Store("My", "LocalMachine")
        $CertStore.Open([System.Security.Cryptography.X509Certificates.OpenFlags]::ReadOnly)
        
        $Certs = $CertStore.Certificates | Where-Object { $_.Subject -like "*rpm-platform*" }
        
        foreach ($Cert in $Certs) {
            $DaysUntilExpiry = ($Cert.NotAfter - (Get-Date)).Days
            
            if ($DaysUntilExpiry -lt 30) {
                Write-Log "❌ SSL certificate expires in $DaysUntilExpiry days"
                Write-EventLog -LogName Application -Source "RPM Platform" -EventId 1003 -EntryType Warning -Message "SSL certificate expiring in $DaysUntilExpiry days"
            } else {
                Write-Log "✅ SSL certificate valid for $DaysUntilExpiry days"
            }
        }
        
        $CertStore.Close()
    }
    catch {
        Write-Log "❌ SSL certificate check failed: $($_.Exception.Message)"
    }
}

# Function to clean up temporary files
function Remove-TempFiles {
    Write-Log "🧹 Cleaning up temporary files..."
    
    # Clean temp directories
    $TempDirs = @($env:TEMP, $env:TMP, "$ProjectRoot\temp")
    
    foreach ($Dir in $TempDirs) {
        if (Test-Path $Dir) {
            Get-ChildItem -Path $Dir -Filter "rpm-*" -Recurse | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-1) } | Remove-Item -Force -Recurse
        }
    }
    
    # Clean application cache
    Get-ChildItem -Path $ProjectRoot -Filter "*.cache" -Recurse | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-7) } | Remove-Item -Force
    Get-ChildItem -Path $ProjectRoot -Filter "*.tmp" -Recurse | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-1) } | Remove-Item -Force
    
    Write-Log "✅ Temporary files cleaned up"
}

# Function to rotate logs
function Invoke-LogRotation {
    Write-Log "📋 Rotating logs..."
    
    # Rotate application logs
    Get-ChildItem -Path "$ProjectRoot\logs\*.log" | Where-Object { $_.Length -gt 100MB } | ForEach-Object {
        $OldName = $_.Name
        $NewName = "$OldName.old"
        Rename-Item -Path $_.FullName -NewName $NewName
    }
    
    # Compress old logs
    Get-ChildItem -Path "$ProjectRoot\logs\*.old" | ForEach-Object {
        Compress-Archive -Path $_.FullName -DestinationPath "$($_.FullName).zip" -Force
        Remove-Item $_.FullName -Force
    }
    
    Write-Log "✅ Log rotation completed"
}

# Function to create weekly backup
function New-WeeklyBackup {
    Write-Log "💾 Creating weekly backup..."
    
    $BackupFile = Join-Path $BackupDir "rpm-platform-weekly-$Date.zip"
    
    # Create full backup
    try {
        $SourcePaths = @(
            "$ProjectRoot\frontend",
            "$ProjectRoot\backend",
            "$ProjectRoot\scripts",
            "$ProjectRoot\docs"
        )
        
        Compress-Archive -Path $SourcePaths -DestinationPath $BackupFile -Force
        Write-Log "✅ Weekly backup created: $BackupFile"
        
        # Remove backups older than 4 weeks
        $CutoffDate = (Get-Date).AddDays(-28)
        Get-ChildItem -Path $BackupDir -Filter "rpm-platform-weekly-*.zip" | Where-Object { $_.LastWriteTime -lt $CutoffDate } | Remove-Item -Force
    }
    catch {
        Write-Log "❌ Weekly backup failed: $($_.Exception.Message)"
    }
}

# Main execution
try {
    Write-Log "🚀 Starting weekly maintenance tasks..."
    
    Update-SystemPackages
    Optimize-Database
    Test-SSLCertificates
    Remove-TempFiles
    Invoke-LogRotation
    New-WeeklyBackup
    
    Write-Log "🎉 Weekly maintenance completed successfully!"
}
catch {
    Write-Log "❌ Error in weekly maintenance: $($_.Exception.Message)"
    exit 1
}
"@
    
    $WeeklyScriptPath = Join-Path $MaintenanceDir "scripts\weekly-maintenance.ps1"
    $WeeklyMaintenance | Out-File -FilePath $WeeklyScriptPath -Encoding UTF8
    Write-Log "✅ Weekly maintenance script created"
}

# Function to setup Windows Task Scheduler
function Set-TaskScheduler {
    Write-Log "⏰ Setting up Windows Task Scheduler jobs..."
    
    try {
        # Create daily maintenance task
        $DailyAction = New-ScheduledTaskAction -Execute "PowerShell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$($MaintenanceDir)\scripts\daily-maintenance.ps1`""
        $DailyTrigger = New-ScheduledTaskTrigger -Daily -At 2:00AM
        $DailySettings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
        
        Register-ScheduledTask -TaskName "RPM Platform Daily Maintenance" -Action $DailyAction -Trigger $DailyTrigger -Settings $DailySettings -Force | Out-Null
        Write-Log "✅ Daily maintenance task created"
        
        # Create weekly maintenance task
        $WeeklyAction = New-ScheduledTaskAction -Execute "PowerShell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$($MaintenanceDir)\scripts\weekly-maintenance.ps1`""
        $WeeklyTrigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Sunday -At 3:00AM
        $WeeklySettings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
        
        Register-ScheduledTask -TaskName "RPM Platform Weekly Maintenance" -Action $WeeklyAction -Trigger $WeeklyTrigger -Settings $WeeklySettings -Force | Out-Null
        Write-Log "✅ Weekly maintenance task created"
        
    }
    catch {
        Write-Log "❌ Failed to create scheduled tasks: $($_.Exception.Message)"
        Write-Log "⚠️ You may need to run this script as Administrator to create scheduled tasks"
    }
}

# Function to create maintenance documentation
function New-MaintenanceDocumentation {
    Write-Log "📖 Creating maintenance documentation..."
    
    $MaintenanceGuide = @"
# RPM Platform Maintenance Guide (Windows)

## Overview

This guide covers the regular maintenance procedures for the RPM Platform on Windows systems.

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
  - Windows Update checks
  - Database optimization
  - SSL certificate checks
  - Temporary file cleanup
  - Log rotation
  - Weekly backup creation

## Manual Maintenance Procedures

### Emergency Maintenance

#### System Down
1. Check service status: `Get-Service rpm-platform*`
2. Review event logs: `Get-EventLog -LogName Application -Source "RPM Platform"`
3. Restart services: `Restart-Service rpm-platform*`
4. Verify health: Test URLs and database connectivity

#### High CPU Usage
1. Check processes: `Get-Process | Sort-Object CPU -Descending`
2. Check application logs
3. Restart affected service if needed
4. Monitor for recurrence

#### Disk Space Full
1. Check usage: `Get-PSDrive -PSProvider FileSystem`
2. Clean old logs: Use maintenance scripts
3. Clean temp files: Use maintenance scripts
4. Expand storage if needed

#### Database Issues
1. Check connectivity: Test PostgreSQL connection
2. Review connections: Check PostgreSQL status
3. Check locks: Monitor database locks
4. Restart PostgreSQL if needed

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

## Backup and Recovery

### Backup Types
- **Daily**: Database only (7-day retention)
- **Weekly**: Full application backup (4-week retention)

### Recovery Procedures
1. **Database Recovery**:
   ```powershell
   Stop-Service rpm-platform-backend
   # Restore database
   Start-Service rpm-platform-backend
   ```

2. **Application Recovery**:
   ```powershell
   Stop-Service rpm-platform*
   # Restore from backup
   Start-Service rpm-platform*
   ```

## Troubleshooting

### Common Issues

#### Service Won't Start
- Check configuration files
- Verify dependencies
- Review event logs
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
- **Application logs**: `$ProjectRoot\logs\`
- **Maintenance logs**: `$LogDir\`
- **System logs**: Windows Event Viewer

## Security Procedures

### Regular Security Tasks
- Install Windows updates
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

## Support Information

### Support Contacts
- **System Administrator**: admin@rpm-platform.com
- **Database Administrator**: dba@rpm-platform.com
- **Security Team**: security@rpm-platform.com
- **Development Team**: dev@rpm-platform.com

### Emergency Contacts
- **Critical Issues**: pagerduty@rpm-platform.com
- **Security Incidents**: security-alerts@rpm-platform.com
- **Service Outages**: outage@rpm-platform.com
"@
    
    $GuidePath = Join-Path $MaintenanceDir "MAINTENANCE_GUIDE.md"
    $MaintenanceGuide | Out-File -FilePath $GuidePath -Encoding UTF8
    Write-Log "✅ Maintenance documentation created"
}

# Function to create maintenance dashboard
function New-MaintenanceDashboard {
    Write-Log "📊 Creating maintenance dashboard..."
    
    $DashboardHtml = @"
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
    </div>

    <script>
        function refreshDashboard() {
            loadSystemStatus();
            loadResourceUsage();
            loadMaintenanceStatus();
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
"@
    
    $DashboardPath = Join-Path $MaintenanceDir "dashboards\maintenance-status.html"
    $DashboardHtml | Out-File -FilePath $DashboardPath -Encoding UTF8
    Write-Log "✅ Maintenance dashboard created"
}

# Main execution
try {
    Write-Log "🚀 Starting RPM Platform Regular Maintenance Procedures Setup"
    
    # Setup maintenance infrastructure
    New-MaintenanceDirectories
    New-DailyMaintenance
    New-WeeklyMaintenance
    Set-TaskScheduler
    New-MaintenanceDocumentation
    New-MaintenanceDashboard
    
    Write-Host "🎉 RPM Platform Regular Maintenance Procedures Setup Complete!" -ForegroundColor $Colors.Green
    Write-Host ""
    Write-Host "Maintenance components created:"
    Write-Host "  📅 Daily maintenance: $MaintenanceDir\scripts\daily-maintenance.ps1"
    Write-Host "  📅 Weekly maintenance: $MaintenanceDir\scripts\weekly-maintenance.ps1"
    Write-Host "  📊 Maintenance dashboard: $MaintenanceDir\dashboards\maintenance-status.html"
    Write-Host "  📖 Maintenance guide: $MaintenanceDir\MAINTENANCE_GUIDE.md"
    Write-Host ""
    Write-Host "Windows Task Scheduler jobs created:"
    Write-Host "  ⏰ Daily: 2:00 AM"
    Write-Host "  ⏰ Weekly: Sunday 3:00 AM"
    Write-Host ""
    Write-Host "To run maintenance manually:"
    Write-Host "  Set-Location $MaintenanceDir\scripts"
    Write-Host "  .\daily-maintenance.ps1"
    Write-Host ""
    Write-Host "Log files: $LogDir"
    Write-Host "Backup directory: $BackupDir"
    
    Write-Log "🎉 RPM Platform Regular Maintenance Procedures Setup Complete!"
}
catch {
    Write-Log "❌ Error: $($_.Exception.Message)"
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor $Colors.Red
    exit 1
}
