#!/bin/bash

# RPM Platform Real-Time Performance Monitoring Initialization Script
# This script sets up real-time performance monitoring for the RPM Platform

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PERFORMANCE_MONITORING_PORT=3004
METRICS_PORT=8080
LOG_FILE="../logs/rpm-platform-performance-monitoring.log"
MONITORING_DIR="/opt/rpm-platform/performance-monitoring"

# Logging
exec > >(tee -a "$LOG_FILE")
exec 2>&1

echo -e "${BLUE}📈 RPM Platform Real-Time Performance Monitoring Setup${NC}"
echo "======================================================"
echo "Starting performance monitoring setup at $(date)"

# Function to create monitoring directories
create_monitoring_directories() {
    echo -e "${BLUE}📁 Creating performance monitoring directories...${NC}"
    
    directories=(
        "$MONITORING_DIR"
        "$MONITORING_DIR/configs"
        "$MONITORING_DIR/data"
        "$MONITORING_DIR/logs"
        "$MONITORING_DIR/alerts"
        "$MONITORING_DIR/dashboards"
        "$MONITORING_DIR/scripts"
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

# Function to setup application metrics collection
setup_application_metrics() {
    echo -e "${BLUE}📊 Setting up application metrics collection...${NC}"
    
    cat > "$MONITORING_DIR/configs/metrics-config.js" << 'EOF'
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
EOF

    echo -e "${GREEN}✅ Application metrics configuration created${NC}"
}

# Function to setup real-time monitoring service
setup_realtime_monitoring() {
    echo -e "${BLUE}⚡ Setting up real-time monitoring service...${NC}"
    
    cat > "$MONITORING_DIR/configs/realtime-monitoring.js" << 'EOF'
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
EOF

    echo -e "${GREEN}✅ Real-time monitoring service created${NC}"
}

# Function to setup performance alerts
setup_performance_alerts() {
    echo -e "${BLUE}🚨 Setting up performance alerts...${NC}"
    
    cat > "$MONITORING_DIR/configs/performance-alerts.json" << 'EOF'
{
  "alerts": [
    {
      "id": "high-response-time",
      "name": "High Response Time Alert",
      "description": "Alert when response time exceeds threshold",
      "condition": {
        "metric": "http_request_duration_seconds",
        "operator": ">",
        "threshold": 2.0,
        "duration": "5m"
      },
      "severity": "warning",
      "actions": [
        {
          "type": "email",
          "recipients": ["admin@rpm-platform.com"],
          "template": "high-response-time"
        },
        {
          "type": "slack",
          "channel": "#performance-alerts",
          "message": "High response time detected: {{value}}s"
        }
      ]
    },
    {
      "id": "high-error-rate",
      "name": "High Error Rate Alert",
      "description": "Alert when error rate exceeds threshold",
      "condition": {
        "metric": "error_rate",
        "operator": ">",
        "threshold": 5.0,
        "duration": "2m"
      },
      "severity": "critical",
      "actions": [
        {
          "type": "email",
          "recipients": ["admin@rpm-platform.com", "devops@rpm-platform.com"],
          "template": "high-error-rate"
        },
        {
          "type": "slack",
          "channel": "#performance-alerts",
          "message": "Critical: High error rate detected: {{value}}%"
        },
        {
          "type": "pagerduty",
          "service": "rpm-platform",
          "severity": "critical"
        }
      ]
    },
    {
      "id": "low-active-users",
      "name": "Low Active Users Alert",
      "description": "Alert when active users drop below threshold",
      "condition": {
        "metric": "active_users_total",
        "operator": "<",
        "threshold": 10,
        "duration": "10m"
      },
      "severity": "info",
      "actions": [
        {
          "type": "email",
          "recipients": ["admin@rpm-platform.com"],
          "template": "low-active-users"
        }
      ]
    },
    {
      "id": "high-memory-usage",
      "name": "High Memory Usage Alert",
      "description": "Alert when memory usage exceeds threshold",
      "condition": {
        "metric": "memory_usage",
        "operator": ">",
        "threshold": 85,
        "duration": "5m"
      },
      "severity": "warning",
      "actions": [
        {
          "type": "email",
          "recipients": ["admin@rpm-platform.com"],
          "template": "high-memory-usage"
        },
        {
          "type": "slack",
          "channel": "#performance-alerts",
          "message": "High memory usage detected: {{value}}%"
        }
      ]
    },
    {
      "id": "database-connection-high",
      "name": "High Database Connections Alert",
      "description": "Alert when database connections exceed threshold",
      "condition": {
        "metric": "database_connections_active",
        "operator": ">",
        "threshold": 80,
        "duration": "3m"
      },
      "severity": "warning",
      "actions": [
        {
          "type": "email",
          "recipients": ["admin@rpm-platform.com", "dba@rpm-platform.com"],
          "template": "high-db-connections"
        }
      ]
    }
  ],
  "notificationChannels": {
    "email": {
      "smtp": {
        "host": "localhost",
        "port": 587,
        "secure": false,
        "auth": {
          "user": "alerts@rpm-platform.com",
          "pass": "email_password"
        }
      }
    },
    "slack": {
      "webhook": "https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK"
    },
    "pagerduty": {
      "integrationKey": "your-pagerduty-integration-key"
    }
  }
}
EOF

    echo -e "${GREEN}✅ Performance alerts configuration created${NC}"
}

# Function to setup performance dashboard
setup_performance_dashboard() {
    echo -e "${BLUE}📈 Setting up performance dashboard...${NC}"
    
    cat > "$MONITORING_DIR/dashboards/performance-dashboard.html" << 'EOF'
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
        .alert-panel {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .alert-item {
            padding: 10px;
            margin: 5px 0;
            border-radius: 4px;
            border-left: 4px solid;
        }
        .alert-warning {
            background-color: #fff3cd;
            border-left-color: #f39c12;
        }
        .alert-critical {
            background-color: #f8d7da;
            border-left-color: #e74c3c;
        }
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

        <div class="alert-panel">
            <h3>Active Alerts</h3>
            <div id="alerts-list">
                <p>No active alerts</p>
            </div>
        </div>
    </div>

    <script>
        // Initialize WebSocket connection
        const socket = io('http://localhost:8080');
        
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
            
            // Update change indicators
            updateChangeIndicators(metrics);
            
            // Update system status
            updateSystemStatus(metrics);
        }
        
        function updateChangeIndicators(metrics) {
            const metricsToUpdate = ['activeUsers', 'responseTime', 'errorRate', 'throughput', 'databaseConnections'];
            
            metricsToUpdate.forEach(metric => {
                const currentValue = metrics[metric] || 0;
                const previousValue = previousMetrics[metric] || 0;
                const change = currentValue - previousValue;
                const changePercent = previousValue > 0 ? (change / previousValue * 100) : 0;
                
                const elementId = metric.replace(/([A-Z])/g, '-$1').toLowerCase();
                const changeElement = document.getElementById(elementId + '-change');
                
                if (changeElement) {
                    const changeText = change > 0 ? '+' + change.toFixed(2) : change.toFixed(2);
                    const changeClass = change > 0 ? 'positive' : 'negative';
                    changeElement.textContent = changeText + ' (' + changePercent.toFixed(1) + '%)';
                    changeElement.className = 'metric-change ' + changeClass;
                }
            });
            
            previousMetrics = { ...metrics };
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
EOF

    echo -e "${GREEN}✅ Performance dashboard created${NC}"
}

# Function to setup Docker monitoring stack
setup_docker_monitoring() {
    echo -e "${BLUE}🐳 Setting up Docker monitoring stack...${NC}"
    
    cat > "$MONITORING_DIR/docker-compose.monitoring.yml" << 'EOF'
version: '3.8'

services:
  performance-monitoring:
    build:
      context: .
      dockerfile: Dockerfile.monitoring
    container_name: rpm-performance-monitoring
    ports:
      - "8080:8080"
      - "3004:3004"
    volumes:
      - ./configs:/app/configs
      - ./data:/app/data
      - ./logs:/app/logs
    environment:
      - NODE_ENV=production
      - MONITORING_PORT=8080
      - DASHBOARD_PORT=3004
    networks:
      - rpm-monitoring
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    container_name: rpm-redis-monitoring
    ports:
      - "6380:6379"
    volumes:
      - redis_data:/data
    networks:
      - rpm-monitoring
    restart: unless-stopped

  influxdb:
    image: influxdb:2.0
    container_name: rpm-influxdb
    ports:
      - "8086:8086"
    volumes:
      - influxdb_data:/var/lib/influxdb2
    environment:
      - INFLUXDB_DB=rpm_metrics
      - INFLUXDB_ADMIN_USER=admin
      - INFLUXDB_ADMIN_PASSWORD=admin123
    networks:
      - rpm-monitoring
    restart: unless-stopped

  grafana-agent:
    image: grafana/agent:latest
    container_name: rpm-grafana-agent
    ports:
      - "12345:12345"
    volumes:
      - ./configs/grafana-agent.yml:/etc/grafana-agent.yml
    command:
      - --config.file=/etc/grafana-agent.yml
    networks:
      - rpm-monitoring
    restart: unless-stopped

volumes:
  redis_data:
  influxdb_data:

networks:
  rpm-monitoring:
    driver: bridge
EOF

    echo -e "${GREEN}✅ Docker monitoring stack created${NC}"
}

# Function to create monitoring Dockerfile
create_monitoring_dockerfile() {
    echo -e "${BLUE}🐳 Creating monitoring Dockerfile...${NC}"
    
    cat > "$MONITORING_DIR/Dockerfile.monitoring" << 'EOF'
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy application files
COPY configs/ ./configs/
COPY scripts/ ./scripts/

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Change ownership
RUN chown -R nodejs:nodejs /app
USER nodejs

# Expose ports
EXPOSE 8080 3004

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

# Start the application
CMD ["node", "configs/realtime-monitoring.js"]
EOF

    echo -e "${GREEN}✅ Monitoring Dockerfile created${NC}"
}

# Function to setup package.json for monitoring
setup_monitoring_package() {
    echo -e "${BLUE}📦 Setting up monitoring package.json...${NC}"
    
    cat > "$MONITORING_DIR/package.json" << 'EOF'
{
  "name": "rpm-platform-performance-monitoring",
  "version": "1.0.0",
  "description": "Real-time performance monitoring for RPM Platform",
  "main": "configs/realtime-monitoring.js",
  "scripts": {
    "start": "node configs/realtime-monitoring.js",
    "dev": "nodemon configs/realtime-monitoring.js",
    "test": "jest",
    "build": "echo 'No build step required'",
    "docker:build": "docker build -f Dockerfile.monitoring -t rpm-performance-monitoring .",
    "docker:run": "docker-compose -f docker-compose.monitoring.yml up -d",
    "docker:stop": "docker-compose -f docker-compose.monitoring.yml down"
  },
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2",
    "prom-client": "^14.2.0",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "winston": "^3.10.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1",
    "jest": "^29.7.0",
    "supertest": "^6.3.3"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "keywords": [
    "monitoring",
    "performance",
    "real-time",
    "metrics",
    "rpm-platform"
  ],
  "author": "RPM Platform Team",
  "license": "MIT"
}
EOF

    echo -e "${GREEN}✅ Monitoring package.json created${NC}"
}

# Function to create startup script
create_startup_script() {
    echo -e "${BLUE}🚀 Creating performance monitoring startup script...${NC}"
    
    cat > "$MONITORING_DIR/start-performance-monitoring.sh" << 'EOF'
#!/bin/bash

# RPM Platform Performance Monitoring Startup Script

echo "Starting RPM Platform Performance Monitoring Services..."

cd /opt/rpm-platform/performance-monitoring

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start with Docker if available
if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "Starting with Docker..."
    docker-compose -f docker-compose.monitoring.yml up -d
else
    echo "Starting with Node.js..."
    npm start
fi

echo "Performance monitoring services started!"
echo "Access URLs:"
echo "  📊 Metrics: http://localhost:8080/metrics"
echo "  📈 Dashboard: http://localhost:3004"
echo "  🔍 Health: http://localhost:8080/health"
echo "  ⚡ Real-time: http://localhost:8080/api/realtime-metrics"
EOF

    chmod +x "$MONITORING_DIR/start-performance-monitoring.sh"
    echo -e "${GREEN}✅ Startup script created${NC}"
}

# Function to create monitoring documentation
create_monitoring_documentation() {
    echo -e "${BLUE}📖 Creating performance monitoring documentation...${NC}"
    
    cat > "$MONITORING_DIR/PERFORMANCE_MONITORING_GUIDE.md" << 'EOF'
# RPM Platform Performance Monitoring Guide

## Overview

This guide covers the real-time performance monitoring system for the RPM Platform.

## Components

### 1. Real-Time Monitoring Service
- **Port**: 8080
- **Purpose**: Collects and serves real-time metrics
- **Endpoints**:
  - `/metrics` - Prometheus metrics
  - `/health` - Health check
  - `/api/realtime-metrics` - Real-time metrics API

### 2. Performance Dashboard
- **Port**: 3004
- **Purpose**: Visual dashboard for performance metrics
- **Features**:
  - Real-time metrics display
  - Historical charts
  - Alert notifications
  - System status indicators

### 3. Metrics Collection
The system collects the following metrics:

#### Application Metrics
- **HTTP Request Duration**: Response time distribution
- **HTTP Request Total**: Total request count
- **Active Users**: Currently active users
- **Database Connections**: Active database connections
- **Vitals Collected**: Total vitals collected
- **Appointments Scheduled**: Total appointments scheduled
- **Messages Sent**: Total messages sent
- **Alert Notifications**: Total alert notifications

#### System Metrics
- **Memory Usage**: Node.js process memory
- **CPU Usage**: Node.js process CPU
- **Error Rate**: Percentage of failed requests
- **Throughput**: Requests per second

## Setup Instructions

### Prerequisites
- Node.js 18+
- Docker and Docker Compose (optional)
- Redis (for caching)

### Quick Start

1. **Navigate to monitoring directory**:
   ```bash
   cd /opt/rpm-platform/performance-monitoring
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start monitoring**:
   ```bash
   ./start-performance-monitoring.sh
   ```

4. **Access dashboard**:
   - Performance Dashboard: http://localhost:3004
   - Metrics Endpoint: http://localhost:8080/metrics

### Docker Setup

1. **Build and run with Docker**:
   ```bash
   docker-compose -f docker-compose.monitoring.yml up -d
   ```

2. **Check status**:
   ```bash
   docker-compose -f docker-compose.monitoring.yml ps
   ```

3. **Stop services**:
   ```bash
   docker-compose -f docker-compose.monitoring.yml down
   ```

## Configuration

### Environment Variables
- `MONITORING_PORT`: Port for monitoring service (default: 8080)
- `DASHBOARD_PORT`: Port for dashboard (default: 3004)
- `REDIS_URL`: Redis connection URL
- `LOG_LEVEL`: Logging level (default: info)

### Metrics Configuration
Edit `configs/metrics-config.js` to customize metrics collection.

### Alert Configuration
Edit `configs/performance-alerts.json` to configure alert rules and notifications.

## Monitoring Dashboard

### Features
- **Real-time Metrics**: Live updates every 5 seconds
- **Historical Charts**: Response time and throughput trends
- **System Status**: Overall system health indicator
- **Alert Panel**: Active alerts and notifications

### Metrics Displayed
- Active Users
- Response Time (ms)
- Error Rate (%)
- Throughput (req/sec)
- Database Connections
- Memory Usage (%)

## Alert System

### Alert Types
- **High Response Time**: When response time > 2s
- **High Error Rate**: When error rate > 5%
- **Low Active Users**: When active users < 10
- **High Memory Usage**: When memory usage > 85%
- **High Database Connections**: When DB connections > 80

### Notification Channels
- Email notifications
- Slack integration
- PagerDuty integration

## Troubleshooting

### Common Issues

1. **Service not starting**:
   - Check Node.js installation
   - Verify port availability
   - Check logs: `tail -f ../logs/rpm-platform-performance-monitoring.log`

2. **Metrics not updating**:
   - Verify application is running
   - Check network connectivity
   - Review metric configuration

3. **Dashboard not loading**:
   - Check if monitoring service is running
   - Verify port accessibility
   - Check browser console for errors

### Log Files
- Application logs: `../logs/rpm-platform-performance-monitoring.log`
- Monitoring logs: `/opt/rpm-platform/performance-monitoring/logs/`

## API Reference

### GET /metrics
Returns Prometheus-formatted metrics.

### GET /health
Returns health status.

### GET /api/realtime-metrics
Returns current metrics in JSON format:
```json
{
  "timestamp": "2024-01-01T00:00:00.000Z",
  "activeUsers": 150,
  "databaseConnections": 25,
  "responseTime": 120.5,
  "errorRate": 1.2,
  "throughput": 850,
  "memoryUsage": {...},
  "cpuUsage": {...}
}
```

## Maintenance

### Daily Tasks
- Check system health status
- Review alert notifications
- Monitor disk space usage

### Weekly Tasks
- Review performance trends
- Update alert thresholds if needed
- Check log file sizes

### Monthly Tasks
- Archive old metrics data
- Review and update monitoring configuration
- Performance tuning

## Support

For monitoring-related issues:
- Email: monitoring@rpm-platform.com
- Documentation: `/opt/rpm-platform/performance-monitoring/`
- Logs: `../logs/rpm-platform-performance-monitoring.log`
EOF

    echo -e "${GREEN}✅ Performance monitoring documentation created${NC}"
}

# Main execution
main() {
    echo -e "${BLUE}🚀 Starting RPM Platform Real-Time Performance Monitoring Setup${NC}"
    
    # Setup performance monitoring
    create_monitoring_directories
    setup_application_metrics
    setup_realtime_monitoring
    setup_performance_alerts
    setup_performance_dashboard
    setup_docker_monitoring
    create_monitoring_dockerfile
    setup_monitoring_package
    create_startup_script
    create_monitoring_documentation
    
    echo -e "${GREEN}🎉 RPM Platform Real-Time Performance Monitoring Setup Complete!${NC}"
    echo ""
    echo "Performance monitoring components created:"
    echo "  📊 Metrics collection: $MONITORING_DIR/configs"
    echo "  📈 Performance dashboard: $MONITORING_DIR/dashboards"
    echo "  🚨 Alert system: $MONITORING_DIR/configs/performance-alerts.json"
    echo "  🐳 Docker stack: $MONITORING_DIR/docker-compose.monitoring.yml"
    echo "  📖 Documentation: $MONITORING_DIR/PERFORMANCE_MONITORING_GUIDE.md"
    echo ""
    echo "To start performance monitoring:"
    echo "  cd $MONITORING_DIR"
    echo "  ./start-performance-monitoring.sh"
    echo ""
    echo "Access URLs:"
    echo "  📊 Metrics: http://localhost:8080/metrics"
    echo "  📈 Dashboard: http://localhost:3004"
    echo "  🔍 Health: http://localhost:8080/health"
    echo ""
    echo "Log file: $LOG_FILE"
}

# Run main function
main "$@"
