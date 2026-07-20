#!/bin/bash

# RPM Platform Production Monitoring Setup Script
# This script configures the production monitoring dashboard and related services

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
MONITORING_PORT=3001
PROMETHEUS_PORT=9090
GRAFANA_PORT=3000
ALERTMANAGER_PORT=9093

# Logging
LOG_FILE="../logs/rpm-platform-monitoring-setup.log"
exec > >(tee -a "$LOG_FILE")
exec 2>&1

echo -e "${BLUE}🚀 RPM Platform Production Monitoring Setup${NC}"
echo "============================================"
echo "Starting monitoring setup at $(date)"

# Function to check if a service is running
check_service() {
    local service=$1
    if systemctl is-active --quiet "$service"; then
        echo -e "${GREEN}✅ $service is running${NC}"
        return 0
    else
        echo -e "${RED}❌ $service is not running${NC}"
        return 1
    fi
}

# Function to check if a port is available
check_port() {
    local port=$1
    if netstat -tuln | grep -q ":$port "; then
        echo -e "${YELLOW}⚠️  Port $port is already in use${NC}"
        return 1
    else
        echo -e "${GREEN}✅ Port $port is available${NC}"
        return 0
    fi
}

# Function to create monitoring directories
create_directories() {
    echo -e "${BLUE}📁 Creating monitoring directories...${NC}"
    
    directories=(
        "/opt/rpm-platform/monitoring"
        "/opt/rpm-platform/monitoring/prometheus"
        "/opt/rpm-platform/monitoring/grafana"
        "/opt/rpm-platform/monitoring/alertmanager"
        "/opt/rpm-platform/monitoring/logs"
        "/opt/rpm-platform/monitoring/configs"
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

# Function to setup Prometheus configuration
setup_prometheus() {
    echo -e "${BLUE}📊 Setting up Prometheus...${NC}"
    
    cat > /opt/rpm-platform/monitoring/configs/prometheus.yml << 'EOF'
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "/opt/rpm-platform/monitoring/configs/alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - localhost:9093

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
EOF

    echo -e "${GREEN}✅ Prometheus configuration created${NC}"
}

# Function to setup alert rules
setup_alert_rules() {
    echo -e "${BLUE}🚨 Setting up alert rules...${NC}"
    
    cat > /opt/rpm-platform/monitoring/configs/alert_rules.yml << 'EOF'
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

      - alert: HighResponseTime
        expr: http_request_duration_seconds{quantile="0.95"} > 2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High response time"
          description: "95th percentile response time is above 2 seconds"

      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate"
          description: "Error rate is above 5% for more than 5 minutes"

      - alert: DatabaseConnectionsHigh
        expr: pg_stat_activity_count > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High database connections"
          description: "Database connections are above 80"

      - alert: RedisMemoryHigh
        expr: redis_memory_used_bytes / redis_memory_max_bytes * 100 > 85
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High Redis memory usage"
          description: "Redis memory usage is above 85%"
EOF

    echo -e "${GREEN}✅ Alert rules created${NC}"
}

# Function to setup AlertManager
setup_alertmanager() {
    echo -e "${BLUE}🚨 Setting up AlertManager...${NC}"
    
    cat > /opt/rpm-platform/monitoring/configs/alertmanager.yml << 'EOF'
global:
  smtp_smarthost: 'localhost:587'
  smtp_from: 'alerts@rpm-platform.com'

route:
  group_by: ['alertname']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: 'web.hook'

receivers:
  - name: 'web.hook'
    email_configs:
      - to: 'admin@rpm-platform.com'
        subject: '[RPM Platform Alert] {{ .GroupLabels.alertname }}'
        body: |
          {{ range .Alerts }}
          Alert: {{ .Annotations.summary }}
          Description: {{ .Annotations.description }}
          Labels: {{ range .Labels.SortedPairs }}{{ .Name }}={{ .Value }} {{ end }}
          {{ end }}
    slack_configs:
      - api_url: 'YOUR_SLACK_WEBHOOK_URL'
        channel: '#rpm-platform-alerts'
        title: 'RPM Platform Alert'
        text: '{{ range .Alerts }}{{ .Annotations.summary }}{{ end }}'

inhibit_rules:
  - source_match:
      severity: 'critical'
    target_match:
      severity: 'warning'
    equal: ['alertname', 'dev', 'instance']
EOF

    echo -e "${GREEN}✅ AlertManager configuration created${NC}"
}

# Function to setup Grafana dashboards
setup_grafana() {
    echo -e "${BLUE}📊 Setting up Grafana dashboards...${NC}"
    
    # Create Grafana datasource configuration
    cat > /opt/rpm-platform/monitoring/configs/grafana-datasources.yml << 'EOF'
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://localhost:9090
    isDefault: true
    editable: true
EOF

    # Create main dashboard JSON
    cat > /opt/rpm-platform/monitoring/configs/rpm-platform-dashboard.json << 'EOF'
{
  "dashboard": {
    "id": null,
    "title": "RPM Platform Overview",
    "tags": ["rpm-platform"],
    "timezone": "browser",
    "panels": [
      {
        "id": 1,
        "title": "System Overview",
        "type": "stat",
        "gridPos": {"h": 8, "w": 12, "x": 0, "y": 0},
        "targets": [
          {
            "expr": "up{job=~\"rpm-platform.*\"}",
            "legendFormat": "{{job}}"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "color": {"mode": "thresholds"},
            "thresholds": {"steps": [{"color": "red", "value": 0}, {"color": "green", "value": 1}]}
          }
        }
      },
      {
        "id": 2,
        "title": "CPU Usage",
        "type": "graph",
        "gridPos": {"h": 8, "w": 12, "x": 12, "y": 0},
        "targets": [
          {
            "expr": "100 - (avg by(instance) (irate(node_cpu_seconds_total{mode=\"idle\"}[5m])) * 100)",
            "legendFormat": "CPU Usage %"
          }
        ]
      },
      {
        "id": 3,
        "title": "Memory Usage",
        "type": "graph",
        "gridPos": {"h": 8, "w": 12, "x": 0, "y": 8},
        "targets": [
          {
            "expr": "(node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100",
            "legendFormat": "Memory Usage %"
          }
        ]
      },
      {
        "id": 4,
        "title": "Response Time",
        "type": "graph",
        "gridPos": {"h": 8, "w": 12, "x": 12, "y": 8},
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          },
          {
            "expr": "histogram_quantile(0.50, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "50th percentile"
          }
        ]
      },
      {
        "id": 5,
        "title": "Request Rate",
        "type": "graph",
        "gridPos": {"h": 8, "w": 12, "x": 0, "y": 16},
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "Requests/sec"
          }
        ]
      },
      {
        "id": 6,
        "title": "Error Rate",
        "type": "graph",
        "gridPos": {"h": 8, "w": 12, "x": 12, "y": 16},
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m]) / rate(http_requests_total[5m]) * 100",
            "legendFormat": "Error Rate %"
          }
        ]
      }
    ],
    "time": {"from": "now-1h", "to": "now"},
    "refresh": "30s"
  }
}
EOF

    echo -e "${GREEN}✅ Grafana dashboards created${NC}"
}

# Function to create monitoring service files
create_service_files() {
    echo -e "${BLUE}🔧 Creating monitoring service files...${NC}"
    
    # Prometheus service
    cat > /tmp/prometheus.service << 'EOF'
[Unit]
Description=Prometheus
Wants=network-online.target
After=network-online.target

[Service]
User=prometheus
Group=prometheus
Type=simple
ExecStart=/usr/local/bin/prometheus \
  --config.file=/opt/rpm-platform/monitoring/configs/prometheus.yml \
  --storage.tsdb.path=/opt/rpm-platform/monitoring/prometheus \
  --web.console.libraries=/etc/prometheus/console_libraries \
  --web.console.templates=/etc/prometheus/consoles \
  --storage.tsdb.retention.time=30d \
  --web.enable-lifecycle

[Install]
WantedBy=multi-user.target
EOF

    # Grafana service
    cat > /tmp/grafana.service << 'EOF'
[Unit]
Description=Grafana
After=network.target

[Service]
User=grafana
Group=grafana
Type=notify
ExecStart=/usr/sbin/grafana-server \
  --config=/etc/grafana/grafana.ini \
  --cfgpath=/etc/grafana/ \
  --homepath=/usr/share/grafana \
  --packaging=deb

[Install]
WantedBy=multi-user.target
EOF

    # AlertManager service
    cat > /tmp/alertmanager.service << 'EOF'
[Unit]
Description=Alertmanager
After=network.target

[Service]
User=alertmanager
Group=alertmanager
Type=simple
ExecStart=/usr/local/bin/alertmanager \
  --config.file=/opt/rpm-platform/monitoring/configs/alertmanager.yml \
  --storage.path=/opt/rpm-platform/monitoring/alertmanager

[Install]
WantedBy=multi-user.target
EOF

    echo -e "${GREEN}✅ Service files created${NC}"
}

# Function to setup monitoring containers with Docker
setup_docker_monitoring() {
    echo -e "${BLUE}🐳 Setting up monitoring with Docker...${NC}"
    
    cat > /opt/rpm-platform/monitoring/docker-compose.monitoring.yml << 'EOF'
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    container_name: rpm-prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./configs/prometheus.yml:/etc/prometheus/prometheus.yml
      - ./configs/alert_rules.yml:/etc/prometheus/alert_rules.yml
      - ./prometheus:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--storage.tsdb.retention.time=30d'
      - '--web.enable-lifecycle'
    networks:
      - monitoring

  grafana:
    image: grafana/grafana:latest
    container_name: rpm-grafana
    ports:
      - "3000:3000"
    volumes:
      - ./configs/grafana-datasources.yml:/etc/grafana/provisioning/datasources/grafana-datasources.yml
      - ./configs/rpm-platform-dashboard.json:/etc/grafana/provisioning/dashboards/rpm-platform-dashboard.json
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
      - "9093:9093"
    volumes:
      - ./configs/alertmanager.yml:/etc/alertmanager/alertmanager.yml
      - ./alertmanager:/alertmanager
    networks:
      - monitoring

  node-exporter:
    image: prom/node-exporter:latest
    container_name: rpm-node-exporter
    ports:
      - "9100:9100"
    volumes:
      - /proc:/host/proc:ro
      - /sys:/host/sys:ro
      - /:/rootfs:ro
    command:
      - '--path.procfs=/host/proc'
      - '--path.rootfs=/rootfs'
      - '--path.sysfs=/host/sys'
      - '--collector.filesystem.mount-points-exclude=^/(sys|proc|dev|host|etc)($$|/)'
    networks:
      - monitoring

networks:
  monitoring:
    driver: bridge
EOF

    echo -e "${GREEN}✅ Docker monitoring configuration created${NC}"
}

# Function to start monitoring services
start_monitoring() {
    echo -e "${BLUE}🚀 Starting monitoring services...${NC}"
    
    cd /opt/rpm-platform/monitoring
    
    # Start with Docker
    if command -v docker &> /dev/null; then
        echo -e "${BLUE}Starting monitoring with Docker...${NC}"
        docker-compose -f docker-compose.monitoring.yml up -d
        
        # Wait for services to start
        echo -e "${YELLOW}⏳ Waiting for services to start...${NC}"
        sleep 30
        
        # Check if services are running
        if docker ps | grep -q "rpm-prometheus"; then
            echo -e "${GREEN}✅ Prometheus is running${NC}"
        else
            echo -e "${RED}❌ Prometheus failed to start${NC}"
        fi
        
        if docker ps | grep -q "rpm-grafana"; then
            echo -e "${GREEN}✅ Grafana is running${NC}"
        else
            echo -e "${RED}❌ Grafana failed to start${NC}"
        fi
        
        if docker ps | grep -q "rpm-alertmanager"; then
            echo -e "${GREEN}✅ AlertManager is running${NC}"
        else
            echo -e "${RED}❌ AlertManager failed to start${NC}"
        fi
    else
        echo -e "${RED}❌ Docker not found. Please install Docker first.${NC}"
        exit 1
    fi
}

# Function to verify monitoring setup
verify_monitoring() {
    echo -e "${BLUE}🔍 Verifying monitoring setup...${NC}"
    
    # Check Prometheus
    if curl -s http://localhost:9090/api/v1/status/config > /dev/null; then
        echo -e "${GREEN}✅ Prometheus is accessible${NC}"
    else
        echo -e "${RED}❌ Prometheus is not accessible${NC}"
    fi
    
    # Check Grafana
    if curl -s http://localhost:3000/api/health > /dev/null; then
        echo -e "${GREEN}✅ Grafana is accessible${NC}"
    else
        echo -e "${RED}❌ Grafana is not accessible${NC}"
    fi
    
    # Check AlertManager
    if curl -s http://localhost:9093/api/v1/status > /dev/null; then
        echo -e "${GREEN}✅ AlertManager is accessible${NC}"
    else
        echo -e "${RED}❌ AlertManager is not accessible${NC}"
    fi
}

# Function to create monitoring startup script
create_startup_script() {
    echo -e "${BLUE}📝 Creating monitoring startup script...${NC}"
    
    cat > /opt/rpm-platform/monitoring/start-monitoring.sh << 'EOF'
#!/bin/bash

# RPM Platform Monitoring Startup Script

echo "Starting RPM Platform Monitoring Services..."

cd /opt/rpm-platform/monitoring

# Start monitoring services
docker-compose -f docker-compose.monitoring.yml up -d

echo "Monitoring services started!"
echo "Access URLs:"
echo "  Prometheus: http://localhost:9090"
echo "  Grafana: http://localhost:3000 (admin/admin123)"
echo "  AlertManager: http://localhost:9093"
EOF

    chmod +x /opt/rpm-platform/monitoring/start-monitoring.sh
    echo -e "${GREEN}✅ Startup script created${NC}"
}

# Main execution
main() {
    echo -e "${BLUE}🚀 Starting RPM Platform Production Monitoring Setup${NC}"
    
    # Check prerequisites
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        echo -e "${RED}❌ Docker Compose is not installed. Please install Docker Compose first.${NC}"
        exit 1
    fi
    
    # Setup monitoring
    create_directories
    setup_prometheus
    setup_alert_rules
    setup_alertmanager
    setup_grafana
    setup_docker_monitoring
    create_startup_script
    start_monitoring
    verify_monitoring
    
    echo -e "${GREEN}🎉 RPM Platform Monitoring Setup Complete!${NC}"
    echo ""
    echo "Access URLs:"
    echo "  📊 Prometheus: http://localhost:9090"
    echo "  📈 Grafana: http://localhost:3000 (admin/admin123)"
    echo "  🚨 AlertManager: http://localhost:9093"
    echo ""
    echo "To start/stop monitoring services:"
    echo "  cd /opt/rpm-platform/monitoring"
    echo "  docker-compose -f docker-compose.monitoring.yml up -d"
    echo "  docker-compose -f docker-compose.monitoring.yml down"
    echo ""
    echo "Log file: $LOG_FILE"
}

# Run main function
main "$@"
