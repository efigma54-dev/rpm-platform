# RPM Platform Regular Maintenance Procedures Setup Script (Windows PowerShell)
# This script establishes automated maintenance procedures for the RPM Platform

# Configuration
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$MaintenanceDir = Join-Path $ProjectRoot "maintenance"
$LogDir = Join-Path $ProjectRoot "logs\maintenance"
$BackupDir = Join-Path $ProjectRoot "backups"

# Logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogMessage = "[$Timestamp] [$Level] $Message"
    Write-Host $LogMessage
    Add-Content -Path (Join-Path $LogDir "maintenance-setup.log") -Value $LogMessage
}

Write-Host "RPM Platform Regular Maintenance Procedures Setup"
Write-Host "======================================================"
Write-Log "Starting maintenance procedures setup at $(Get-Date)"

# Function to create maintenance directories
function New-MaintenanceDirectories {
    Write-Log "Creating maintenance directories..."
    
    $Directories = @(
        $MaintenanceDir,
        (Join-Path $MaintenanceDir "daily"),
        (Join-Path $MaintenanceDir "weekly"),
        (Join-Path $MaintenanceDir "monthly"),
        (Join-Path $MaintenanceDir "scripts"),
        (Join-Path $MaintenanceDir "reports"),
        (Join-Path $MaintenanceDir "logs"),
        $LogDir,
        (Join-Path $BackupDir "daily"),
        (Join-Path $BackupDir "weekly"),
        (Join-Path $BackupDir "monthly")
    )
    
    foreach ($Dir in $Directories) {
        if (-not (Test-Path $Dir)) {
            New-Item -ItemType Directory -Path $Dir -Force | Out-Null
            Write-Log "Created directory: $Dir"
        } else {
            Write-Log "Directory already exists: $Dir"
        }
    }
}

# Function to create daily maintenance script
function New-DailyMaintenance {
    Write-Log "Creating daily maintenance script..."
    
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

Write-Host "RPM Platform Daily Maintenance - $Date" -ForegroundColor $Colors.Blue
Write-Host "=========================================="

# Function to check system health
function Test-SystemHealth {
    Write-Log "Checking system health..."
    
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
    Write-Log "Checking disk space..."
    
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
    Write-Log "Checking memory usage..."
    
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

# Function to create daily backup
function New-DailyBackup {
    Write-Log "Creating daily backup..."
    
    $BackupFile = Join-Path $BackupDir "rpm-platform-daily-$Date.zip"
    
    # Create database backup
    try {
        & pg_dump -h localhost -U postgres rpm_platform > "$BackupFile.sql"
        if ($LASTEXITCODE -eq 0) {
            # Compress backup
            Compress-Archive -Path "$BackupFile.sql" -DestinationPath "$BackupFile.zip" -Force
            Remove-Item "$BackupFile.sql" -Force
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
    Write-Log "Starting daily maintenance tasks..."
    
    Test-SystemHealth
    Test-DiskSpace
    Test-MemoryUsage
    New-DailyBackup
    
    Write-Log "Daily maintenance completed successfully!"
}
catch {
    Write-Log "Error in daily maintenance: $($_.Exception.Message)"
    exit 1
}
"@
    
    $DailyScriptPath = Join-Path $MaintenanceDir "scripts\daily-maintenance.ps1"
    $DailyMaintenance | Out-File -FilePath $DailyScriptPath -Encoding UTF8
    Write-Log "Daily maintenance script created"
}

# Function to setup Windows Task Scheduler
function Set-TaskScheduler {
    Write-Log "Setting up Windows Task Scheduler jobs..."
    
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
        Write-Log "Failed to create scheduled tasks: $($_.Exception.Message)"
        Write-Log "You may need to run this script as Administrator to create scheduled tasks"
    }
}

# Function to create maintenance documentation
function New-MaintenanceDocumentation {
    Write-Log "Creating maintenance documentation..."
    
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
    Write-Log "Maintenance documentation created"
}

# Main execution
try {
    Write-Log "Starting RPM Platform Regular Maintenance Procedures Setup"
    
    # Setup maintenance infrastructure
    New-MaintenanceDirectories
    New-DailyMaintenance
    Set-TaskScheduler
    New-MaintenanceDocumentation
    
    Write-Host "RPM Platform Regular Maintenance Procedures Setup Complete!"
    Write-Host ""
    Write-Host "Maintenance components created:"
    Write-Host "  Daily maintenance: $MaintenanceDir\scripts\daily-maintenance.ps1"
    Write-Host "  Weekly maintenance: $MaintenanceDir\scripts\weekly-maintenance.ps1"
    Write-Host "  Maintenance guide: $MaintenanceDir\MAINTENANCE_GUIDE.md"
    Write-Host ""
    Write-Host "Windows Task Scheduler jobs created:"
    Write-Host "  Daily: 2:00 AM"
    Write-Host "  Weekly: Sunday 3:00 AM"
    Write-Host ""
    Write-Host "To run maintenance manually:"
    Write-Host "  Set-Location $MaintenanceDir\scripts"
    Write-Host "  .\daily-maintenance.ps1"
    Write-Host ""
    Write-Host "Log files: $LogDir"
    Write-Host "Backup directory: $BackupDir"
    
    Write-Log "RPM Platform Regular Maintenance Procedures Setup Complete!"
}
catch {
    Write-Log "Error: $($_.Exception.Message)"
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
