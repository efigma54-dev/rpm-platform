# RPM Platform Deployment Script (PowerShell)
# This script automates the deployment process for the RPM Platform

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("staging", "production")]
    [string]$Environment = "staging",
    
    [Parameter(Mandatory=$false)]
    [bool]$BackupBeforeDeploy = $true,
    
    [Parameter(Mandatory=$false)]
    [int]$HealthCheckTimeout = 300,
    
    [Parameter(Mandatory=$false)]
    [switch]$Rollback,
    
    [Parameter(Mandatory=$false)]
    [switch]$Help
)

# Configuration
$ErrorActionPreference = "Stop"

# Colors for output
$Colors = @{
    Red = "Red"
    Green = "Green"
    Yellow = "Yellow"
    Blue = "Blue"
    White = "White"
}

# Logging functions
function Write-Log {
    param([string]$Message)
    Write-Host "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $Message" -ForegroundColor $Colors.Blue
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor $Colors.Red
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor $Colors.Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor $Colors.Yellow
}

# Check prerequisites
function Test-Prerequisites {
    Write-Log "Checking prerequisites..."
    
    # Check if Docker is running
    try {
        $null = docker info 2>$null
    }
    catch {
        Write-Error "Docker is not running. Please start Docker first."
        exit 1
    }
    
    # Check if docker-compose is available
    if (-not (Get-Command docker-compose -ErrorAction SilentlyContinue)) {
        Write-Error "docker-compose is not installed."
        exit 1
    }
    
    # Check if required environment files exist
    $envFile = ".env.$Environment"
    if (-not (Test-Path $envFile)) {
        Write-Error "Environment file $envFile not found."
        exit 1
    }
    
    Write-Success "Prerequisites check passed"
}

# Backup current deployment
function Backup-Deployment {
    if ($BackupBeforeDeploy) {
        Write-Log "Creating backup of current deployment..."
        
        $backupDir = "backups\$(Get-Date -Format 'yyyyMMdd_HHmmss')"
        New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
        
        # Backup docker-compose state
        if (Test-Path "docker-compose.yml") {
            Copy-Item "docker-compose.yml" "$backupDir\"
        }
        
        # Backup environment files
        $envFile = ".env.$Environment"
        if (Test-Path $envFile) {
            Copy-Item $envFile "$backupDir\"
        }
        
        # Backup database if postgres is running
        $postgresStatus = docker-compose ps postgres | Select-String "Up"
        if ($postgresStatus) {
            Write-Log "Creating database backup..."
            docker-compose exec -T postgres pg_dump -U postgres rpm_platform | gzip > "$backupDir\database_backup.sql.gz"
        }
        
        Write-Success "Backup created in $backupDir"
    }
}

# Run tests before deployment
function Invoke-Tests {
    Write-Log "Running tests..."
    
    try {
        # Frontend tests
        Write-Log "Running frontend tests..."
        npm run test:unit
        
        # Type checking
        Write-Log "Running type checking..."
        npm run type-check
        
        # Build test
        Write-Log "Running build test..."
        npm run build:prod
        
        Write-Success "All tests passed"
    }
    catch {
        Write-Error "Tests failed: $($_.Exception.Message)"
        exit 1
    }
}

# Build application
function Build-Application {
    Write-Log "Building application for $Environment..."
    
    try {
        # Build frontend
        Write-Log "Building frontend..."
        npm run build:prod
        
        # Build backend if exists
        if (Test-Path "..\backend") {
            Write-Log "Building backend..."
            Push-Location "..\backend"
            pip install -r requirements.txt
            Pop-Location
        }
        
        Write-Success "Application built successfully"
    }
    catch {
        Write-Error "Build failed: $($_.Exception.Message)"
        exit 1
    }
}

# Deploy application
function Deploy-Application {
    Write-Log "Deploying application to $Environment..."
    
    try {
        # Set environment
        $env:NODE_ENV = $Environment
        
        # Stop existing services
        Write-Log "Stopping existing services..."
        docker-compose -f "docker-compose.$Environment.yml" down
        
        # Pull latest images
        Write-Log "Pulling latest images..."
        docker-compose -f "docker-compose.$Environment.yml" pull
        
        # Start services
        Write-Log "Starting services..."
        docker-compose -f "docker-compose.$Environment.yml" up -d
        
        Write-Success "Application deployed successfully"
    }
    catch {
        Write-Error "Deployment failed: $($_.Exception.Message)"
        exit 1
    }
}

# Health check
function Test-Health {
    Write-Log "Performing health check..."
    
    $timeout = $HealthCheckTimeout
    $elapsed = 0
    
    while ($elapsed -lt $timeout) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost/health" -TimeoutSec 5 -ErrorAction Stop
            if ($response.StatusCode -eq 200) {
                Write-Success "Health check passed"
                return $true
            }
        }
        catch {
            # Continue trying
        }
        
        Start-Sleep -Seconds 5
        $elapsed += 5
        Write-Log "Health check in progress... (${elapsed}s elapsed)"
    }
    
    Write-Error "Health check failed after ${timeout}s"
    return $false
}

# Post-deployment verification
function Test-PostDeployment {
    Write-Log "Running post-deployment verification..."
    
    try {
        # Check if all services are running
        Write-Log "Checking service status..."
        docker-compose -f "docker-compose.$Environment.yml" ps
        
        # Check logs for any errors
        Write-Log "Checking for errors in logs..."
        $logs = docker-compose -f "docker-compose.$Environment.yml" logs --tail=50
        if ($logs -match "(?i)error") {
            Write-Warning "Errors found in logs. Please check manually."
        } else {
            Write-Success "No errors found in logs"
        }
        
        # Check database connectivity
        $dbCheck = docker-compose -f "docker-compose.$Environment.yml" exec -T postgres pg_isready -U postgres 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Database is ready"
        } else {
            Write-Error "Database is not ready"
            return $false
        }
        
        Write-Success "Post-deployment verification completed"
        return $true
    }
    catch {
        Write-Error "Post-deployment verification failed: $($_.Exception.Message)"
        return $false
    }
}

# Cleanup old images and containers
function Invoke-Cleanup {
    Write-Log "Cleaning up old images and containers..."
    
    try {
        # Remove unused images
        docker image prune -f
        
        # Remove unused containers
        docker container prune -f
        
        Write-Success "Cleanup completed"
    }
    catch {
        Write-Warning "Cleanup failed: $($_.Exception.Message)"
    }
}

# Rollback function
function Invoke-Rollback {
    Write-Log "Rolling back deployment..."
    
    try {
        # Get latest backup
        $latestBackup = Get-ChildItem -Path "backups" -Directory | Sort-Object CreationTime -Descending | Select-Object -First 1
        
        if (-not $latestBackup) {
            Write-Error "No backup found for rollback"
            exit 1
        }
        
        Write-Log "Rolling back to backup: $($latestBackup.Name)"
        
        # Restore environment files
        $envBackup = "backups\$($latestBackup.Name)\.env.$Environment"
        if (Test-Path $envBackup) {
            Copy-Item $envBackup ".env.$Environment"
        }
        
        # Restore database
        $dbBackup = "backups\$($latestBackup.Name)\database_backup.sql.gz"
        if (Test-Path $dbBackup) {
            Write-Log "Restoring database..."
            gunzip -c $dbBackup | docker-compose -f "docker-compose.$Environment.yml" exec -T postgres psql -U postgres rpm_platform
        }
        
        # Restart services
        docker-compose -f "docker-compose.$Environment.yml" restart
        
        Write-Success "Rollback completed"
    }
    catch {
        Write-Error "Rollback failed: $($_.Exception.Message)"
        exit 1
    }
}

# Show usage
function Show-Usage {
    Write-Host "Usage: .\deploy.ps1 [-Environment <staging|production>] [-BackupBeforeDeploy <true|false>] [-HealthCheckTimeout <seconds>] [-Rollback] [-Help]"
    Write-Host ""
    Write-Host "Parameters:"
    Write-Host "  Environment          Deployment environment (default: staging)"
    Write-Host "  BackupBeforeDeploy   Create backup before deployment (default: true)"
    Write-Host "  HealthCheckTimeout  Health check timeout in seconds (default: 300)"
    Write-Host "  Rollback             Rollback to latest backup"
    Write-Host "  Help                 Show this help message"
    Write-Host ""
    Write-Host "Examples:"
    Write-Host "  .\deploy.ps1                    # Deploy to staging with default settings"
    Write-Host "  .\deploy.ps1 -Environment production        # Deploy to production"
    Write-Host "  .\deploy.ps1 -Environment staging -BackupBeforeDeploy \$false      # Deploy to staging without backup"
    Write-Host "  .\deploy.ps1 -Environment production -HealthCheckTimeout 600  # Deploy to production with 10min timeout"
    Write-Host "  .\deploy.ps1 -Rollback          # Rollback to latest backup"
}

# Main deployment function
function Invoke-Deployment {
    Write-Log "Starting RPM Platform deployment to $Environment..."
    
    # Run deployment steps
    Test-Prerequisites
    Backup-Deployment
    Invoke-Tests
    Build-Application
    Deploy-Application
    
    # Health check
    if (-not (Test-Health)) {
        Write-Error "Health check failed. Consider rolling back."
        exit 1
    }
    
    # Post-deployment verification
    if (-not (Test-PostDeployment)) {
        Write-Error "Post-deployment verification failed. Consider rolling back."
        exit 1
    }
    
    Invoke-Cleanup
    
    Write-Success "Deployment completed successfully!"
    Write-Log "Application is now running at http://localhost"
}

# Handle help parameter
if ($Help) {
    Show-Usage
    exit 0
}

# Handle rollback
if ($Rollback) {
    Invoke-Rollback
    exit 0
}

# Run main function
Invoke-Deployment
