import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// Badge component implementation
const Badge = ({ children, className = "", variant = "default" }: { children: React.ReactNode; className?: string; variant?: string }) => {
  const variantClasses = {
    default: "bg-blue-100 text-blue-800",
    secondary: "bg-gray-100 text-gray-800",
    destructive: "bg-red-100 text-red-800"
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${variantClasses[variant as keyof typeof variantClasses] || variantClasses.default} ${className}`}>
      {children}
    </span>
  );
};
import { Button } from '@/components/ui/button';
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  HardDrive,
  MemoryStick,
  Network,
  Server,
  Shield,
  TrendingDown,
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';

interface SystemMetrics {
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  uptime: number;
  loadAverage: number[];
}

interface ApplicationMetrics {
  responseTime: number;
  errorRate: number;
  throughput: number;
  activeUsers: number;
  requestsPerSecond: number;
  cacheHitRate: number;
}

interface DatabaseMetrics {
  connections: number;
  queryTime: number;
  cacheHitRate: number;
  diskUsage: number;
  replicationLag: number;
}

interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  timestamp: string;
  resolved: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface HealthStatus {
  frontend: 'healthy' | 'unhealthy' | 'degraded';
  backend: 'healthy' | 'unhealthy' | 'degraded';
  database: 'healthy' | 'unhealthy' | 'degraded';
  cache: 'healthy' | 'unhealthy' | 'degraded';
  cdn: 'healthy' | 'unhealthy' | 'degraded';
}

export default function MonitoringDashboard() {
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics>({
    cpu: 0,
    memory: 0,
    disk: 0,
    network: 0,
    uptime: 0,
    loadAverage: [0, 0, 0]
  });

  const [applicationMetrics, setApplicationMetrics] = useState<ApplicationMetrics>({
    responseTime: 0,
    errorRate: 0,
    throughput: 0,
    activeUsers: 0,
    requestsPerSecond: 0,
    cacheHitRate: 0
  });

  const [databaseMetrics, setDatabaseMetrics] = useState<DatabaseMetrics>({
    connections: 0,
    queryTime: 0,
    cacheHitRate: 0,
    diskUsage: 0,
    replicationLag: 0
  });

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [healthStatus, setHealthStatus] = useState<HealthStatus>({
    frontend: 'healthy',
    backend: 'healthy',
    database: 'healthy',
    cache: 'healthy',
    cdn: 'healthy'
  });

  const [selectedTimeRange, setSelectedTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Update system metrics
      setSystemMetrics(prev => ({
        ...prev,
        cpu: Math.random() * 100,
        memory: Math.random() * 100,
        disk: Math.random() * 100,
        network: Math.random() * 100,
        uptime: prev.uptime + 1,
        loadAverage: [
          Math.random() * 2,
          Math.random() * 2,
          Math.random() * 2
        ]
      }));

      // Update application metrics
      setApplicationMetrics(prev => ({
        ...prev,
        responseTime: 100 + Math.random() * 200,
        errorRate: Math.random() * 5,
        throughput: 1000 + Math.random() * 500,
        activeUsers: 100 + Math.floor(Math.random() * 900),
        requestsPerSecond: 50 + Math.random() * 150,
        cacheHitRate: 80 + Math.random() * 20
      }));

      // Update database metrics
      setDatabaseMetrics(prev => ({
        ...prev,
        connections: 10 + Math.floor(Math.random() * 90),
        queryTime: 10 + Math.random() * 40,
        cacheHitRate: 85 + Math.random() * 15,
        diskUsage: Math.random() * 100,
        replicationLag: Math.random() * 100
      }));

      // Generate random alerts
      if (Math.random() > 0.9) {
        const newAlert: Alert = {
          id: Date.now().toString(),
          type: Math.random() > 0.7 ? 'error' : Math.random() > 0.5 ? 'warning' : 'info',
          message: generateRandomAlert(),
          timestamp: new Date().toISOString(),
          resolved: false,
          severity: Math.random() > 0.8 ? 'critical' : Math.random() > 0.6 ? 'high' : Math.random() > 0.3 ? 'medium' : 'low'
        };
        setAlerts(prev => [newAlert, ...prev.slice(0, 9)]);
      }
    }, autoRefresh ? 5000 : 10000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const generateRandomAlert = (): string => {
    const alerts = [
      'High CPU usage detected',
      'Database connection pool exhausted',
      'Memory usage above threshold',
      'API response time increased',
      'Cache hit rate below optimal',
      'Disk space running low',
      'Network latency increased',
      'Error rate spike detected',
      'Active users count increased significantly',
      'Database replication lag detected'
    ];
    return alerts[Math.floor(Math.random() * alerts.length)];
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500';
      case 'degraded': return 'bg-yellow-500';
      case 'unhealthy': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getMetricColor = (value: number, threshold: { warning: number; critical: number }) => {
    if (value >= threshold.critical) return 'text-red-600';
    if (value >= threshold.warning) return 'text-yellow-600';
    return 'text-green-600';
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const resolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert =>
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  };

  const activeAlerts = alerts.filter(alert => !alert.resolved);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Production Monitoring</h1>
          <p className="text-gray-600">Real-time system and application metrics</p>
        </div>
        <div className="flex gap-4">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value as any)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="1h">Last 1 hour</option>
            <option value="6h">Last 6 hours</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
          <Button
            variant={autoRefresh ? "default" : "outline"}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <Activity className="w-4 h-4 mr-2" />
            Auto Refresh: {autoRefresh ? 'ON' : 'OFF'}
          </Button>
        </div>
      </div>

      {/* Health Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            System Health Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(healthStatus).map(([service, status]) => (
              <div key={service} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getHealthColor(status)}`} />
                <span className="capitalize">{service}</span>
                <Badge variant={status === 'healthy' ? 'default' : status === 'degraded' ? 'secondary' : 'destructive'}>
                  {status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              CPU Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMetricColor(systemMetrics.cpu, { warning: 70, critical: 90 })}`}>
              {systemMetrics.cpu.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500">
              Load: {systemMetrics.loadAverage[0].toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MemoryStick className="w-4 h-4" />
              Memory Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMetricColor(systemMetrics.memory, { warning: 80, critical: 95 })}`}>
              {systemMetrics.memory.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500">
              Available: {(100 - systemMetrics.memory).toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <HardDrive className="w-4 h-4" />
              Disk Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMetricColor(systemMetrics.disk, { warning: 80, critical: 95 })}`}>
              {systemMetrics.disk.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500">
              Free: {(100 - systemMetrics.disk).toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Network className="w-4 h-4" />
              Network I/O
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMetricColor(systemMetrics.network, { warning: 70, critical: 90 })}`}>
              {systemMetrics.network.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500">
              Bandwidth utilization
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Application Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Response Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMetricColor(applicationMetrics.responseTime, { warning: 200, critical: 500 })}`}>
              {applicationMetrics.responseTime.toFixed(0)}ms
            </div>
            <div className="text-xs text-gray-500">
              {applicationMetrics.responseTime > 500 ? 'Critical' : applicationMetrics.responseTime > 200 ? 'Warning' : 'Good'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Error Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMetricColor(applicationMetrics.errorRate, { warning: 2, critical: 5 })}`}>
              {applicationMetrics.errorRate.toFixed(2)}%
            </div>
            <div className="text-xs text-gray-500">
              Last {selectedTimeRange}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4" />
              Active Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {applicationMetrics.activeUsers}
            </div>
            <div className="text-xs text-gray-500">
              Currently online
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Requests/sec
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {applicationMetrics.requestsPerSecond.toFixed(0)}
            </div>
            <div className="text-xs text-gray-500">
              Current rate
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Database className="w-4 h-4" />
              Cache Hit Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMetricColor(100 - applicationMetrics.cacheHitRate, { warning: 20, critical: 30 })}`}>
              {applicationMetrics.cacheHitRate.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500">
              Efficiency
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Server className="w-4 h-4" />
              Uptime
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatUptime(systemMetrics.uptime)}
            </div>
            <div className="text-xs text-gray-500">
              System uptime
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Database Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Database Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <div className="text-sm text-gray-500">Connections</div>
              <div className="text-lg font-semibold">{databaseMetrics.connections}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Query Time</div>
              <div className={`text-lg font-semibold ${getMetricColor(databaseMetrics.queryTime, { warning: 50, critical: 100 })}`}>
                {databaseMetrics.queryTime.toFixed(1)}ms
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Cache Hit Rate</div>
              <div className={`text-lg font-semibold ${getMetricColor(100 - databaseMetrics.cacheHitRate, { warning: 15, critical: 25 })}`}>
                {databaseMetrics.cacheHitRate.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Disk Usage</div>
              <div className={`text-lg font-semibold ${getMetricColor(databaseMetrics.diskUsage, { warning: 80, critical: 95 })}`}>
                {databaseMetrics.diskUsage.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Replication Lag</div>
              <div className={`text-lg font-semibold ${getMetricColor(databaseMetrics.replicationLag, { warning: 50, critical: 100 })}`}>
                {databaseMetrics.replicationLag.toFixed(0)}ms
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Active Alerts ({activeAlerts.length})
            </div>
            <Button variant="outline" size="sm" onClick={() => setAlerts([])}>
              Clear All
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeAlerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
              <p>No active alerts</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${alert.type === 'error' ? 'border-red-200 bg-red-50' :
                    alert.type === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                      'border-blue-200 bg-blue-50'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${alert.severity === 'critical' ? 'bg-red-500' :
                      alert.severity === 'high' ? 'bg-orange-500' :
                        alert.severity === 'medium' ? 'bg-yellow-500' :
                          'bg-blue-500'
                      }`} />
                    <div>
                      <p className="font-medium">{alert.message}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => resolveAlert(alert.id)}
                  >
                    Resolve
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
