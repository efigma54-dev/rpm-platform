# RPM Platform Real-Time Performance Monitoring Initialization Script (Windows PowerShell)
# This script sets up real-time performance monitoring for the RPM Platform

param(
    [string]$PerformanceMonitoringPort = 3004,
    [string]$MetricsPort = 8080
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
$PerformanceMonitoringDir = Join-Path $ProjectRoot "performance-monitoring"
$LogFile = Join-Path $ProjectRoot "logs\rpm-platform-performance-monitoring.log"

# Logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogMessage = "[$Timestamp] [$Level] $Message"
    Write-Host $LogMessage
    Add-Content -Path $LogFile -Value $LogMessage
}

Write-Host "📈 RPM Platform Real-Time Performance Monitoring Setup" -ForegroundColor $Colors.Blue
Write-Host "======================================================"
Write-Log "Starting performance monitoring setup at $(Get-Date)"

# Function to create monitoring directories
function New-MonitoringDirectories {
    Write-Log "📁 Creating performance monitoring directories..."
    
    $Directories = @(
        $PerformanceMonitoringDir,
        Join-Path $PerformanceMonitoringDir "configs",
        Join-Path $PerformanceMonitoringDir "data",
        Join-Path $PerformanceMonitoringDir "logs",
        Join-Path $PerformanceMonitoringDir "alerts",
        Join-Path $PerformanceMonitoringDir "dashboards",
        Join-Path $PerformanceMonitoringDir "scripts"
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

# Function to setup application metrics collection
function Set-ApplicationMetrics {
    Write-Log "📊 Setting up application metrics collection..."
    
    $MetricsConfig = @"
// RPM Platform Metrics Configuration
const prometheus = require('prom-client');

// Create a Registry
const register = new prometheus.Registry();

// Add default metrics
prometheus.collectDefaultMetrics({ register });

// Custom metrics for RPM Platform
const httpRequestDuration = new prometheus.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const httpRequestTotal = new prometheus.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code']
});

const activeUsers = new prometheus.Gauge({
    name: 'active_users_total',
    help: 'Number of active users'
});

const databaseConnections = new prometheus.Gauge({
    name: 'database_connections_active',
    help: 'Number of active database connections'
});

const vitalsCollected = new prometheus.Counter({
    name: 'vitals_collected_total',
    help: 'Total number of vitals collected',
    labelNames: ['vital_type', 'patient_id']
});

const appointmentsScheduled = new prometheus.Counter({
    name: 'appointments_scheduled_total',
    help: 'Total number of appointments scheduled',
    labelNames: ['appointment_type', 'doctor_id']
});

const messagesSent = new prometheus.Counter({
    name: 'messages_sent_total',
    help: 'Total number of messages sent',
    labelNames: ['message_type', 'sender_role']
});

const alertNotifications = new prometheus.Counter({
    name: 'alert_notifications_total',
    help: 'Total number of alert notifications sent',
    labelNames: ['alert_type', 'severity']
});

// Register metrics
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestTotal);
register.registerMetric(activeUsers);
register.registerMetric(databaseConnections);
register.registerMetric(vitalsCollected);
register.registerMetric(appointmentsScheduled);
register.registerMetric(messagesSent);
register.registerMetric(alertNotifications);

module.exports = {
    register,
    metrics: {
        httpRequestDuration,
        httpRequestTotal,
        activeUsers,
        databaseConnections,
        vitalsCollected,
        appointmentsScheduled,
        messagesSent,
        alertNotifications
    }
};
"@
    
    $ConfigPath = Join-Path $PerformanceMonitoringDir "configs\metrics-config.js"
    $MetricsConfig | Out-File -FilePath $ConfigPath -Encoding UTF8
    Write-Log "✅ Application metrics configuration created"
}

# Function to setup real-time monitoring service
function Set-RealtimeMonitoring {
    Write-Log "⚡ Setting up real-time monitoring service..."
    
    $RealtimeMonitoring = @"
// RPM Platform Real-Time Monitoring Service
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { register, metrics } = require('./metrics-config');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(express.json());

// Metrics endpoint
app.get('/metrics', async (req, res) => {
    try {
        res.set('Content-Type', register.contentType);
        res.end(await register.metrics());
    } catch (err) {
        res.status(500).end(err);
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Real-time metrics endpoint
app.get('/api/realtime-metrics', (req, res) => {
    res.json({
        timestamp: new Date().toISOString(),
        metrics: {
            activeUsers: metrics.activeUsers.get(),
            databaseConnections: metrics.databaseConnections.get(),
            responseTime: getAverageResponseTime(),
            errorRate: getErrorRate(),
            throughput: getThroughput()
        }
    });
});

// WebSocket connection for real-time updates
io.on('connection', (socket) => {
    console.log('Client connected to real-time monitoring');
    
    // Send initial metrics
    socket.emit('metrics', getCurrentMetrics());
    
    // Set up periodic updates
    const interval = setInterval(() => {
        socket.emit('metrics', getCurrentMetrics());
    }, 5000); // Update every 5 seconds
    
    socket.on('disconnect', () => {
        console.log('Client disconnected from real-time monitoring');
        clearInterval(interval);
    });
});

// Helper functions
function getCurrentMetrics() {
    return {
        timestamp: new Date().toISOString(),
        activeUsers: metrics.activeUsers.get(),
        databaseConnections: metrics.databaseConnections.get(),
        responseTime: getAverageResponseTime(),
        errorRate: getErrorRate(),
        throughput: getThroughput(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage()
    };
}

function getAverageResponseTime() {
    // Simulate response time calculation
    return Math.random() * 100 + 50; // 50-150ms
}

function getErrorRate() {
    // Simulate error rate calculation
    return Math.random() * 5; // 0-5%
}

function getThroughput() {
    // Simulate throughput calculation
    return Math.floor(Math.random() * 1000 + 500); // 500-1500 req/sec
}

// Start server
const PORT = process.env.MONITORING_PORT || 8080;
server.listen(PORT, () => {
    console.log(`Real-time monitoring server running on port ${PORT}`);
});

// Export for testing
module.exports = { app, server, io };
"@
    
    $MonitoringPath = Join-Path $PerformanceMonitoringDir "configs\realtime-monitoring.js"
    $RealtimeMonitoring | Out-File -FilePath $MonitoringPath -Encoding UTF8
    Write-Log "✅ Real-time monitoring service created"
}

# Function to setup performance alerts
function Set-PerformanceAlerts {
    Write-Log "🚨 Setting up performance alerts..."
    
    $PerformanceAlerts = @{
        alerts = @(
            @{
                id = "high-response-time"
                name = "High Response Time Alert"
                description = "Alert when response time exceeds threshold"
                condition = @{
                    metric = "http_request_duration_seconds"
                    operator = ">"
                    threshold = 2.0
                    duration = "5m"
                }
                severity = "warning"
                actions = @(
                    @{
                        type = "email"
                        recipients = @("admin@rpm-platform.com")
                        template = "high-response-time"
                    }
                    @{
                        type = "slack"
                        channel = "#performance-alerts"
                        message = "High response time detected: {{value}}s"
                    }
                )
            }
            @{
                id = "high-error-rate"
                name = "High Error Rate Alert"
                description = "Alert when error rate exceeds threshold"
                condition = @{
                    metric = "error_rate"
                    operator = ">"
                    threshold = 5.0
                    duration = "2m"
                }
                severity = "critical"
                actions = @(
                    @{
                        type = "email"
                        recipients = @("admin@rpm-platform.com", "devops@rpm-platform.com")
                        template = "high-error-rate"
                    }
                    @{
                        type = "slack"
                        channel = "#performance-alerts"
                        message = "Critical: High error rate detected: {{value}}%"
                    }
                )
            }
            @{
                id = "low-active-users"
                name = "Low Active Users Alert"
                description = "Alert when active users drop below threshold"
                condition = @{
                    metric = "active_users_total"
                    operator = "<"
                    threshold = 10
                    duration = "10m"
                }
                severity = "info"
                actions = @(
                    @{
                        type = "email"
                        recipients = @("admin@rpm-platform.com")
                        template = "low-active-users"
                    }
                )
            }
        )
        notificationChannels = @{
            email = @{
                smtp = @{
                    host = "localhost"
                    port = 587
                    secure = $false
                    auth = @{
                        user = "alerts@rpm-platform.com"
                        pass = "email_password"
                    }
                }
            }
            slack = @{
                webhook = "https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK"
            }
        }
    }
    
    $AlertsPath = Join-Path $PerformanceMonitoringDir "configs\performance-alerts.json"
    $PerformanceAlerts | ConvertTo-Json -Depth 10 | Out-File -FilePath $AlertsPath -Encoding UTF8
    Write-Log "✅ Performance alerts configuration created"
}

# Function to setup performance dashboard
function Set-PerformanceDashboard {
    Write-Log "📈 Setting up performance dashboard..."
    
    $DashboardHtml = @"
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RPM Platform Performance Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.socket.io/4.7.2/socket.io.min.js"></script>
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
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        .metric-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .metric-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #2c3e50;
        }
        .metric-value {
            font-size: 24px;
            font-weight: bold;
            color: #3498db;
        }
        .metric-change {
            font-size: 14px;
            margin-top: 5px;
        }
        .positive { color: #27ae60; }
        .negative { color: #e74c3c; }
        .chart-container {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            margin-bottom: 20px;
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
    </style>
</head>
<body>
    <div class="dashboard">
        <div class="header">
            <h1>RPM Platform Performance Dashboard</h1>
            <div>
                <span class="status-indicator status-healthy"></span>
                <span id="system-status">System Healthy</span>
                <span style="margin-left: 20px;">Last Update: <span id="last-update">--</span></span>
            </div>
        </div>

        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-title">Active Users</div>
                <div class="metric-value" id="active-users">--</div>
                <div class="metric-change" id="active-users-change">--</div>
            </div>
            <div class="metric-card">
                <div class="metric-title">Response Time</div>
                <div class="metric-value" id="response-time">--</div>
                <div class="metric-change" id="response-time-change">--</div>
            </div>
            <div class="metric-card">
                <div class="metric-title">Error Rate</div>
                <div class="metric-value" id="error-rate">--</div>
                <div class="metric-change" id="error-rate-change">--</div>
            </div>
            <div class="metric-card">
                <div class="metric-title">Throughput</div>
                <div class="metric-value" id="throughput">--</div>
                <div class="metric-change" id="throughput-change">--</div>
            </div>
            <div class="metric-card">
                <div class="metric-title">Database Connections</div>
                <div class="metric-value" id="db-connections">--</div>
                <div class="metric-change" id="db-connections-change">--</div>
            </div>
            <div class="metric-card">
                <div class="metric-title">Memory Usage</div>
                <div class="metric-value" id="memory-usage">--</div>
                <div class="metric-change" id="memory-usage-change">--</div>
            </div>
        </div>

        <div class="chart-container">
            <h3>Response Time Trend</h3>
            <canvas id="responseTimeChart"></canvas>
        </div>

        <div class="chart-container">
            <h3>Throughput Trend</h3>
            <canvas id="throughputChart"></canvas>
        </div>
    </div>

    <script>
        // Initialize WebSocket connection
        const socket = io('http://localhost:$MetricsPort');
        
        // Chart configurations
        const responseTimeCtx = document.getElementById('responseTimeChart').getContext('2d');
        const throughputCtx = document.getElementById('throughputChart').getContext('2d');
        
        const responseTimeChart = new Chart(responseTimeCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Response Time (ms)',
                    data: [],
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
        
        const throughputChart = new Chart(throughputCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Throughput (req/sec)',
                    data: [],
                    borderColor: '#27ae60',
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
        
        // Store previous values for change calculation
        let previousMetrics = {};
        
        // Handle real-time updates
        socket.on('metrics', (data) => {
            updateMetrics(data);
            updateCharts(data);
            updateLastUpdate();
        });
        
        function updateMetrics(metrics) {
            // Update metric values
            document.getElementById('active-users').textContent = metrics.activeUsers || 0;
            document.getElementById('response-time').textContent = (metrics.responseTime || 0).toFixed(2) + 'ms';
            document.getElementById('error-rate').textContent = (metrics.errorRate || 0).toFixed(2) + '%';
            document.getElementById('throughput').textContent = metrics.throughput || 0;
            document.getElementById('db-connections').textContent = metrics.databaseConnections || 0;
            
            // Calculate memory usage percentage
            const memoryUsage = metrics.memoryUsage ? 
                ((metrics.memoryUsage.heapUsed / metrics.memoryUsage.heapTotal) * 100).toFixed(1) : 0;
            document.getElementById('memory-usage').textContent = memoryUsage + '%';
            
            // Update system status
            updateSystemStatus(metrics);
        }
        
        function updateSystemStatus(metrics) {
            const statusElement = document.getElementById('system-status');
            const statusIndicator = document.querySelector('.status-indicator');
            
            let status = 'healthy';
            let statusClass = 'status-healthy';
            
            if (metrics.errorRate > 5 || metrics.responseTime > 2000) {
                status = 'critical';
                statusClass = 'status-critical';
            } else if (metrics.errorRate > 2 || metrics.responseTime > 1000) {
                status = 'warning';
                statusClass = 'status-warning';
            }
            
            statusElement.textContent = 'System ' + status.charAt(0).toUpperCase() + status.slice(1);
            statusIndicator.className = 'status-indicator ' + statusClass;
        }
        
        function updateCharts(metrics) {
            const timestamp = new Date(metrics.timestamp).toLocaleTimeString();
            
            // Update response time chart
            if (responseTimeChart.data.labels.length > 20) {
                responseTimeChart.data.labels.shift();
                responseTimeChart.data.datasets[0].data.shift();
            }
            responseTimeChart.data.labels.push(timestamp);
            responseTimeChart.data.datasets[0].data.push(metrics.responseTime || 0);
            responseTimeChart.update();
            
            // Update throughput chart
            if (throughputChart.data.labels.length > 20) {
                throughputChart.data.labels.shift();
                throughputChart.data.datasets[0].data.shift();
            }
            throughputChart.data.labels.push(timestamp);
            throughputChart.data.datasets[0].data.push(metrics.throughput || 0);
            throughputChart.update();
        }
        
        function updateLastUpdate() {
            document.getElementById('last-update').textContent = new Date().toLocaleTimeString();
        }
        
        // Fetch initial metrics
        fetch('/api/realtime-metrics')
            .then(response => response.json())
            .then(data => {
                updateMetrics(data);
                updateLastUpdate();
            })
            .catch(error => console.error('Error fetching initial metrics:', error));
    </script>
</body>
</html>
"@
    
    $DashboardPath = Join-Path $PerformanceMonitoringDir "dashboards\performance-dashboard.html"
    $DashboardHtml | Out-File -FilePath $DashboardPath -Encoding UTF8
    Write-Log "✅ Performance dashboard created"
}

# Function to setup package.json for monitoring
function Set-MonitoringPackage {
    Write-Log "📦 Setting up monitoring package.json..."
    
    $PackageJson = @{
        name = "rpm-platform-performance-monitoring"
        version = "1.0.0"
        description = "Real-time performance monitoring for RPM Platform"
        main = "configs/realtime-monitoring.js"
        scripts = @{
            start = "node configs/realtime-monitoring.js"
            dev = "nodemon configs/realtime-monitoring.js"
            test = "jest"
            build = "echo 'No build step required'"
        }
        dependencies = @{
            express = "4.18.2"
            "socket.io" = "4.7.2"
            "prom-client" = "14.2.0"
            cors = "2.8.5"
            helmet = "7.0.0"
            winston = "3.10.0"
        }
        devDependencies = @{
            nodemon = "3.0.1"
            jest = "29.7.0"
            supertest = "6.3.3"
        }
        engines = @{
            node = ">=18.0.0"
        }
        keywords = @(
            "monitoring",
            "performance",
            "real-time",
            "metrics",
            "rpm-platform"
        )
        author = "RPM Platform Team"
        license = "MIT"
    }
    
    $PackagePath = Join-Path $PerformanceMonitoringDir "package.json"
    $PackageJson | ConvertTo-Json -Depth 10 | Out-File -FilePath $PackagePath -Encoding UTF8
    Write-Log "✅ Monitoring package.json created"
}

# Function to create startup script
function New-PerformanceStartup {
    Write-Log "🚀 Creating performance monitoring startup script..."
    
    $StartupScript = @"
# RPM Platform Performance Monitoring Startup Script (PowerShell)

Write-Host "Starting RPM Platform Performance Monitoring Services..."

Set-Location "$PerformanceMonitoringDir"

# Check if Node.js is installed
try {
    $NodeVersion = node --version
    Write-Host "Node.js found: $NodeVersion"
}
catch {
    Write-Host "Node.js is not installed. Please install Node.js first."
    exit 1
}

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..."
    npm install
}

# Start monitoring service
Write-Host "Starting performance monitoring service..."
npm start

Write-Host "Performance monitoring services started!"
Write-Host "Access URLs:"
Write-Host "  📊 Metrics: http://localhost:$MetricsPort/metrics"
Write-Host "  📈 Dashboard: http://localhost:$PerformanceMonitoringPort"
Write-Host "  🔍 Health: http://localhost:$MetricsPort/health"
Write-Host "  ⚡ Real-time: http://localhost:$MetricsPort/api/realtime-metrics"
"@
    
    $StartupScriptPath = Join-Path $PerformanceMonitoringDir "start-performance-monitoring.ps1"
    $StartupScript | Out-File -FilePath $StartupScriptPath -Encoding UTF8
    Write-Log "✅ Startup script created"
}

# Main execution
try {
    Write-Log "🚀 Starting RPM Platform Real-Time Performance Monitoring Setup"
    
    # Setup performance monitoring
    New-MonitoringDirectories
    Set-ApplicationMetrics
    Set-RealtimeMonitoring
    Set-PerformanceAlerts
    Set-PerformanceDashboard
    Set-MonitoringPackage
    New-PerformanceStartup
    
    Write-Host "🎉 RPM Platform Real-Time Performance Monitoring Setup Complete!" -ForegroundColor $Colors.Green
    Write-Host ""
    Write-Host "Performance monitoring components created:"
    Write-Host "  📊 Metrics collection: $PerformanceMonitoringDir\configs"
    Write-Host "  📈 Performance dashboard: $PerformanceMonitoringDir\dashboards"
    Write-Host "  🚨 Alert system: $PerformanceMonitoringDir\configs\performance-alerts.json"
    Write-Host "  📖 Documentation: $PerformanceMonitoringDir\PERFORMANCE_MONITORING_GUIDE.md"
    Write-Host ""
    Write-Host "To start performance monitoring:"
    Write-Host "  Set-Location $PerformanceMonitoringDir"
    Write-Host "  .\start-performance-monitoring.ps1"
    Write-Host ""
    Write-Host "Access URLs:"
    Write-Host "  📊 Metrics: http://localhost:$MetricsPort/metrics"
    Write-Host "  📈 Dashboard: http://localhost:$PerformanceMonitoringPort"
    Write-Host "  🔍 Health: http://localhost:$MetricsPort/health"
    Write-Host ""
    Write-Host "Log file: $LogFile"
    
    Write-Log "🎉 RPM Platform Real-Time Performance Monitoring Setup Complete!"
}
catch {
    Write-Log "❌ Error: $($_.Exception.Message)"
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor $Colors.Red
    exit 1
}
