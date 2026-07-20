# RPM Platform Production Monitoring Setup Script (Windows PowerShell)
# This script configures the production monitoring dashboard and related services

param(
    [string]$MonitoringPort = 3001,
    [string]$PrometheusPort = 9090,
    [string]$GrafanaPort = 3000,
    [string]$AlertManagerPort = 9093
)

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
$MonitoringDir = Join-Path $ProjectRoot "monitoring"
$LogFile = Join-Path $ProjectRoot "logs\rpm-platform-monitoring-setup.log"

# Logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogMessage = "[$Timestamp] [$Level] $Message"
    Write-Host $LogMessage
    Add-Content -Path $LogFile -Value $LogMessage
}

Write-Host "🚀 RPM Platform Production Monitoring Setup" -ForegroundColor $Colors.Blue
Write-Host "============================================"
Write-Log "Starting monitoring setup at $(Get-Date)"

# Function to check if a port is available
function Test-Port {
    param([int]$Port)
    try {
        $Connection = New-Object System.Net.Sockets.TcpClient
        $Connection.Connect("localhost", $Port)
        $Connection.Close()
        return $false
    }
    catch {
        return $true
    }
}

# Function to create monitoring directories
function New-MonitoringDirectories {
    Write-Log "📁 Creating monitoring directories..."
    
    $Directories = @(
        $MonitoringDir,
        Join-Path $MonitoringDir "prometheus",
        Join-Path $MonitoringDir "grafana",
        Join-Path $MonitoringDir "alertmanager",
        Join-Path $MonitoringDir "logs",
        Join-Path $MonitoringDir "configs"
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

# Function to setup Prometheus configuration
function Set-PrometheusConfig {
    Write-Log "📊 Setting up Prometheus..."
    
    $PrometheusConfig = @"
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - localhost:$AlertManagerPort

scrape_configs:
  - job_name: 'rpm-platform-frontend'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/api/metrics'
    scrape_interval: 10s

  - job_name: 'rpm-platform-backend'
    static_configs:
      - targets: ['localhost:8000']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['localhost:9100']

  - job_name: 'postgres-exporter'
    static_configs:
      - targets: ['localhost:9187']

  - job_name: 'redis-exporter'
    static_configs:
      - targets: ['localhost:9121']

  - job_name: 'nginx-exporter'
    static_configs:
      - targets: ['localhost:9113']
"@
    
    $ConfigPath = Join-Path $MonitoringDir "configs\prometheus.yml"
    $PrometheusConfig | Out-File -FilePath $ConfigPath -Encoding UTF8
    Write-Log "✅ Prometheus configuration created"
}

# Function to setup alert rules
function Set-AlertRules {
    Write-Log "🚨 Setting up alert rules..."
    
    $AlertRules = @"
groups:
  - name: rpm-platform-alerts
    rules:
      - alert: HighCPUUsage
        expr: 100 - (avg by(instance) (irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High CPU usage detected"
          description: "CPU usage is above 80% for more than 5 minutes"

      - alert: HighMemoryUsage
        expr: (node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100 > 85
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High memory usage detected"
          description: "Memory usage is above 85% for more than 5 minutes"

      - alert: DiskSpaceLow
        expr: (node_filesystem_avail_bytes / node_filesystem_size_bytes) * 100 < 15
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Low disk space"
          description: "Disk space is below 15%"

      - alert: ApplicationDown
        expr: up{job=~"rpm-platform.*"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Application is down"
          description: "RPM Platform application is not responding"
"@
    
    $AlertRulesPath = Join-Path $MonitoringDir "configs\alert_rules.yml"
    $AlertRules | Out-File -FilePath $AlertRulesPath -Encoding UTF8
    Write-Log "✅ Alert rules created"
}

# Function to setup Grafana dashboards
function Set-GrafanaDashboards {
    Write-Log "📊 Setting up Grafana dashboards..."
    
    # Create Grafana datasource configuration
    $GrafanaDatasources = @"
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://localhost:$PrometheusPort
    isDefault: true
    editable: true
"@
    
    $DatasourcesPath = Join-Path $MonitoringDir "configs\grafana-datasources.yml"
    $GrafanaDatasources | Out-File -FilePath $DatasourcesPath -Encoding UTF8
    
    Write-Log "✅ Grafana dashboards created"
}

# Function to setup Docker monitoring
function Set-DockerMonitoring {
    Write-Log "🐳 Setting up monitoring with Docker..."
    
    $DockerCompose = @"
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    container_name: rpm-prometheus
    ports:
      - "$PrometheusPort`:9090"
    volumes:
      - ./configs/prometheus.yml:/etc/prometheus/prometheus.yml
      - ./configs/alert_rules.yml:/etc/prometheus/alert_rules.yml
      - ./prometheus:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--storage.tsdb.retention.time=30d'
      - '--web.enable-lifecycle'
    networks:
      - monitoring

  grafana:
    image: grafana/grafana:latest
    container_name: rpm-grafana
    ports:
      - "$GrafanaPort`:3000"
    volumes:
      - ./configs/grafana-datasources.yml:/etc/grafana/provisioning/datasources/grafana-datasources.yml
      - ./grafana:/var/lib/grafana
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin123
      - GF_USERS_ALLOW_SIGN_UP=false
    networks:
      - monitoring

  alertmanager:
    image: prom/alertmanager:latest
    container_name: rpm-alertmanager
    ports:
      - "$AlertManagerPort`:9093"
    volumes:
      - ./alertmanager:/alertmanager
    networks:
      - monitoring

networks:
  monitoring:
    driver: bridge
"@
    
    $DockerComposePath = Join-Path $MonitoringDir "docker-compose.monitoring.yml"
    $DockerCompose | Out-File -FilePath $DockerComposePath -Encoding UTF8
    Write-Log "✅ Docker monitoring configuration created"
}

# Function to start monitoring services
function Start-Monitoring {
    Write-Log "🚀 Starting monitoring services..."
    
    Set-Location $MonitoringDir
    
    # Check if Docker is available
    try {
        $DockerVersion = docker --version
        Write-Log "✅ Docker found: $DockerVersion"
        
        # Start with Docker
        Write-Log "Starting monitoring with Docker..."
        docker-compose -f docker-compose.monitoring.yml up -d
        
        # Wait for services to start
        Write-Log "⏳ Waiting for services to start..."
        Start-Sleep -Seconds 30
        
        # Check if services are running
        $PrometheusRunning = docker ps | Select-String "rpm-prometheus"
        if ($PrometheusRunning) {
            Write-Log "✅ Prometheus is running"
        } else {
            Write-Log "❌ Prometheus failed to start"
        }
        
        $GrafanaRunning = docker ps | Select-String "rpm-grafana"
        if ($GrafanaRunning) {
            Write-Log "✅ Grafana is running"
        } else {
            Write-Log "❌ Grafana failed to start"
        }
        
        $AlertManagerRunning = docker ps | Select-String "rpm-alertmanager"
        if ($AlertManagerRunning) {
            Write-Log "✅ AlertManager is running"
        } else {
            Write-Log "❌ AlertManager failed to start"
        }
    }
    catch {
        Write-Log "❌ Docker not found. Please install Docker first."
        return
    }
}

# Function to verify monitoring setup
function Test-Monitoring {
    Write-Log "🔍 Verifying monitoring setup..."
    
    # Check Prometheus
    try {
        $PrometheusResponse = Invoke-WebRequest -Uri "http://localhost:$PrometheusPort/api/v1/status/config" -TimeoutSec 5
        if ($PrometheusResponse.StatusCode -eq 200) {
            Write-Log "✅ Prometheus is accessible"
        }
    }
    catch {
        Write-Log "❌ Prometheus is not accessible"
    }
    
    # Check Grafana
    try {
        $GrafanaResponse = Invoke-WebRequest -Uri "http://localhost:$GrafanaPort/api/health" -TimeoutSec 5
        if ($GrafanaResponse.StatusCode -eq 200) {
            Write-Log "✅ Grafana is accessible"
        }
    }
    catch {
        Write-Log "❌ Grafana is not accessible"
    }
    
    # Check AlertManager
    try {
        $AlertManagerResponse = Invoke-WebRequest -Uri "http://localhost:$AlertManagerPort/api/v1/status" -TimeoutSec 5
        if ($AlertManagerResponse.StatusCode -eq 200) {
            Write-Log "✅ AlertManager is accessible"
        }
    }
    catch {
        Write-Log "❌ AlertManager is not accessible"
    }
}

# Function to create monitoring startup script
function New-MonitoringStartup {
    Write-Log "📝 Creating monitoring startup script..."
    
    $StartupScript = @"
# RPM Platform Monitoring Startup Script (PowerShell)

Write-Host "Starting RPM Platform Monitoring Services..."

Set-Location "$MonitoringDir"

# Start monitoring services
docker-compose -f docker-compose.monitoring.yml up -d

Write-Host "Monitoring services started!"
Write-Host "Access URLs:"
Write-Host "  📊 Prometheus: http://localhost:$PrometheusPort"
Write-Host "  📈 Grafana: http://localhost:$GrafanaPort (admin/admin123)"
Write-Host "  🚨 AlertManager: http://localhost:$AlertManagerPort"
"@
    
    $StartupScriptPath = Join-Path $MonitoringDir "start-monitoring.ps1"
    $StartupScript | Out-File -FilePath $StartupScriptPath -Encoding UTF8
    Write-Log "✅ Startup script created"
}

# Main execution
try {
    Write-Log "🚀 Starting RPM Platform Production Monitoring Setup"
    
    # Check prerequisites
    try {
        $DockerVersion = docker --version
        Write-Log "✅ Docker found: $DockerVersion"
    }
    catch {
        Write-Log "❌ Docker is not installed. Please install Docker first."
        exit 1
    }
    
    # Setup monitoring
    New-MonitoringDirectories
    Set-PrometheusConfig
    Set-AlertRules
    Set-GrafanaDashboards
    Set-DockerMonitoring
    New-MonitoringStartup
    Start-Monitoring
    Test-Monitoring
    
    Write-Host "🎉 RPM Platform Monitoring Setup Complete!" -ForegroundColor $Colors.Green
    Write-Host ""
    Write-Host "Access URLs:"
    Write-Host "  📊 Prometheus: http://localhost:$PrometheusPort"
    Write-Host "  📈 Grafana: http://localhost:$GrafanaPort (admin/admin123)"
    Write-Host "  🚨 AlertManager: http://localhost:$AlertManagerPort"
    Write-Host ""
    Write-Host "To start/stop monitoring services:"
    Write-Host "  Set-Location $MonitoringDir"
    Write-Host "  docker-compose -f docker-compose.monitoring.yml up -d"
    Write-Host "  docker-compose -f docker-compose.monitoring.yml down"
    Write-Host ""
    Write-Host "Log file: $LogFile"
    
    Write-Log "🎉 RPM Platform Monitoring Setup Complete!"
}
catch {
    Write-Log "❌ Error: $($_.Exception.Message)"
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor $Colors.Red
    exit 1
}
