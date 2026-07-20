/**
 * ReportsPage — analytics dashboard for doctors/admins
 * Reference: Stripe Dashboard analytics
 * Layout: date range picker + multiple chart sections
 */
import { useState, useEffect, useMemo } from 'react'
import { Calendar, TrendingUp, TrendingDown, Activity, Heart, Droplets, Thermometer, Wind, Download, Filter, BarChart3, LineChart as LineChartIcon, AreaChart as AreaChartIcon, Users, AlertTriangle } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { format, subDays, startOfDay, endOfDay } from 'date-fns'
import type { Patient, VitalReading, Alert } from '@/types'
import { useMockDashboard } from '@/hooks/useMockData'
import { cn, formatVital, getVitalStatus } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'

export default function ReportsPage() {
  const { patients, vitals, alerts } = useMockDashboard()
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'custom'>('30d')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<string>('all')

  // Generate mock data for charts
  const generateTrendData = (days: number) => {
    const data = []
    const now = new Date()

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(now, i)
      const baseHR = 75 + Math.random() * 20
      const baseSpO2 = 96 + Math.random() * 3
      const baseTemp = 36.5 + Math.random() * 1

      data.push({
        date: format(date, 'MMM dd'),
        fullDate: date.toISOString(),
        avgHeartRate: Math.round(baseHR + (Math.random() - 0.5) * 10),
        avgSpO2: Math.round(baseSpO2 + (Math.random() - 0.5) * 2),
        avgTemperature: parseFloat((baseTemp + (Math.random() - 0.5) * 0.5).toFixed(1)),
        totalAlerts: Math.round(Math.random() * 15),
        criticalAlerts: Math.round(Math.random() * 3),
        warningAlerts: Math.round(Math.random() * 5),
        infoAlerts: Math.round(Math.random() * 7),
        activePatients: Math.round(patients.length * (0.7 + Math.random() * 0.3)),
        stablePatients: Math.round(patients.length * (0.5 + Math.random() * 0.3)),
        warningPatients: Math.round(patients.length * (0.1 + Math.random() * 0.2)),
        criticalPatients: Math.round(patients.length * (0.05 + Math.random() * 0.1))
      })
    }

    return data
  }

  const trendData = useMemo(() => {
    switch (dateRange) {
      case '7d': return generateTrendData(7)
      case '30d': return generateTrendData(30)
      case '90d': return generateTrendData(90)
      case 'custom':
        // For custom range, generate 30 days as placeholder
        return generateTrendData(30)
      default: return generateTrendData(30)
    }
  }, [dateRange, patients.length])

  // KPI calculations
  const kpis = useMemo(() => {
    if (trendData.length === 0) return {
      avgHeartRate: 0,
      avgSpO2: 0,
      totalAlerts: 0,
      detectionRate: 0,
      avgHeartRateChange: 0,
      avgSpO2Change: 0,
      totalAlertsChange: 0,
      detectionRateChange: 0
    }

    const current = trendData[trendData.length - 1]
    const previous = trendData[Math.max(0, trendData.length - 8)] // Compare with week ago

    const avgHeartRateChange = previous ? ((current.avgHeartRate - previous.avgHeartRate) / previous.avgHeartRate * 100) : 0
    const avgSpO2Change = previous ? ((current.avgSpO2 - previous.avgSpO2) / previous.avgSpO2 * 100) : 0
    const totalAlertsChange = previous ? ((current.totalAlerts - previous.totalAlerts) / Math.max(1, previous.totalAlerts) * 100) : 0

    // Mock detection rate
    const detectionRate = 87 + Math.random() * 10
    const detectionRateChange = (Math.random() - 0.5) * 5

    return {
      avgHeartRate: current.avgHeartRate,
      avgSpO2: current.avgSpO2,
      totalAlerts: current.totalAlerts,
      detectionRate: Math.round(detectionRate),
      avgHeartRateChange: Math.round(avgHeartRateChange * 10) / 10,
      avgSpO2Change: Math.round(avgSpO2Change * 10) / 10,
      totalAlertsChange: Math.round(totalAlertsChange * 10) / 10,
      detectionRateChange: Math.round(detectionRateChange * 10) / 10
    }
  }, [trendData])

  // Vitals heatmap data (7-day × 24-hour grid)
  const heatmapData = useMemo(() => {
    const data = []
    const vitalsArray = Object.values(vitals)

    for (let hour = 0; hour < 24; hour++) {
      for (let day = 0; day < 7; day++) {
        // Mock data - in real app this would come from actual vitals
        const deviation = Math.random()
        const value = {
          hour,
          day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day],
          deviation,
          intensity: deviation > 0.8 ? 'high' : deviation > 0.5 ? 'medium' : 'low',
          value: Math.round(70 + deviation * 30) // Mock heart rate
        }
        data.push(value)
      }
    }

    return data
  }, [vitals])

  // Alert frequency data
  const alertFrequencyData = useMemo(() => {
    return trendData.map(day => ({
      date: day.date,
      critical: day.criticalAlerts,
      warning: day.warningAlerts,
      info: day.infoAlerts,
      total: day.totalAlerts
    }))
  }, [trendData])

  // Patient status over time
  const patientStatusData = useMemo(() => {
    return trendData.map(day => ({
      date: day.date,
      stable: day.stablePatients,
      warning: day.warningPatients,
      critical: day.criticalPatients
    }))
  }, [trendData])

  // Top alerts data
  const topAlertsData = useMemo(() => {
    const alertTypes = [
      { type: 'Low SpO₂', count: 45, severity: 'critical' as const },
      { type: 'High Heart Rate', count: 32, severity: 'warning' as const },
      { type: 'High Blood Pressure', count: 28, severity: 'warning' as const },
      { type: 'Low Blood Pressure', count: 15, severity: 'warning' as const },
      { type: 'High Temperature', count: 12, severity: 'info' as const },
      { type: 'Medication Reminder', count: 8, severity: 'info' as const }
    ]

    return alertTypes.sort((a, b) => b.count - a.count)
  }, [])

  const handleExport = () => {
    // Placeholder for export functionality
    console.log('Exporting report...')
    alert('Export functionality coming soon!')
  }

  const getKpiColor = (value: number, isPositive: boolean) => {
    if (isPositive) {
      return value > 0 ? 'text-success' : value < 0 ? 'text-danger' : 'text-text-muted'
    } else {
      return value > 0 ? 'text-danger' : value < 0 ? 'text-success' : 'text-text-muted'
    }
  }

  const getKpiIcon = (value: number, isPositive: boolean) => {
    if (value === 0) return null
    return isPositive ? (
      value > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />
    ) : (
      value > 0 ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />
    )
  }

  const getHeatmapColor = (intensity: string) => {
    switch (intensity) {
      case 'high': return '#EF4444'
      case 'medium': return '#F59E0B'
      case 'low': return '#10D9A4'
      default: return '#6B7280'
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Reports</h1>
          <p className="text-xs text-text-muted">Analytics dashboard and insights</p>
        </div>
        <button
          onClick={handleExport}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Date Range Picker */}
      <div className="card p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-text-muted" />
            <span className="text-sm font-medium text-text-primary">Date Range:</span>
          </div>
          <div className="flex items-center gap-1 p-1 bg-bg-card border border-bg-border rounded-lg">
            {(['7d', '30d', '90d'] as const).map(range => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                  dateRange === range
                    ? 'bg-bg-elevated text-text-primary'
                    : 'text-text-muted hover:text-text-secondary'
                )}
              >
                {range === '7d' ? 'Last 7 days' : range === '30d' ? 'Last 30 days' : 'Last 90 days'}
              </button>
            ))}
            <button
              onClick={() => setDateRange('custom')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                dateRange === 'custom'
                  ? 'bg-bg-elevated text-text-primary'
                  : 'text-text-muted hover:text-text-secondary'
              )}
            >
              Custom
            </button>
          </div>

          {dateRange === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="input text-sm"
              />
              <span className="text-text-muted">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="input text-sm"
              />
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <Filter className="w-4 h-4 text-text-muted" />
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="input text-sm"
            >
              <option value="all">All Patients</option>
              {patients.map(patient => (
                <option key={patient.id} value={patient.id}>{patient.full_name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 1 - Trend Overview KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xs text-text-muted">Avg Heart Rate</span>
            <Heart className="w-4 h-4 text-text-muted" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-text-primary" style={{ fontFamily: "'Geist Mono', monospace" }}>
                {kpis.avgHeartRate}
              </p>
              <p className="text-xs text-text-muted">bpm</p>
            </div>
            <div className={cn('flex items-center gap-1', getKpiColor(kpis.avgHeartRateChange, false))}>
              {getKpiIcon(kpis.avgHeartRateChange, false)}
              <span className="text-xs font-medium">
                {Math.abs(kpis.avgHeartRateChange)}%
              </span>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xs text-text-muted">Avg SpO₂</span>
            <Droplets className="w-4 h-4 text-text-muted" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-text-primary" style={{ fontFamily: "'Geist Mono', monospace" }}>
                {kpis.avgSpO2}
              </p>
              <p className="text-xs text-text-muted">%</p>
            </div>
            <div className={cn('flex items-center gap-1', getKpiColor(kpis.avgSpO2Change, true))}>
              {getKpiIcon(kpis.avgSpO2Change, true)}
              <span className="text-xs font-medium">
                {Math.abs(kpis.avgSpO2Change)}%
              </span>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xs text-text-muted">Total Alerts</span>
            <AlertTriangle className="w-4 h-4 text-text-muted" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-text-primary" style={{ fontFamily: "'Geist Mono', monospace" }}>
                {kpis.totalAlerts}
              </p>
              <p className="text-xs text-text-muted">alerts</p>
            </div>
            <div className={cn('flex items-center gap-1', getKpiColor(kpis.totalAlertsChange, false))}>
              {getKpiIcon(kpis.totalAlertsChange, false)}
              <span className="text-xs font-medium">
                {Math.abs(kpis.totalAlertsChange)}%
              </span>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xs text-text-muted">Detection Rate</span>
            <Activity className="w-4 h-4 text-text-muted" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-text-primary" style={{ fontFamily: "'Geist Mono', monospace" }}>
                {kpis.detectionRate}%
              </p>
              <p className="text-xs text-text-muted">accuracy</p>
            </div>
            <div className={cn('flex items-center gap-1', getKpiColor(kpis.detectionRateChange, true))}>
              {getKpiIcon(kpis.detectionRateChange, true)}
              <span className="text-xs font-medium">
                {Math.abs(kpis.detectionRateChange)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2 - Vitals Heatmap */}
      <div className="card p-6 mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Vitals Heatmap - Last 7 Days</h3>
        <p className="text-sm text-text-muted mb-4">Heart rate deviation from normal ranges. Click cells for details.</p>

        <div className="overflow-x-auto">
          <div className="min-w-max">
            {/* Header row */}
            <div className="grid grid-cols-25 gap-1 mb-1">
              <div className="w-12" />
              {Array.from({ length: 24 }, (_, i) => (
                <div key={i} className="w-8 text-center text-2xs text-text-muted">
                  {i}
                </div>
              ))}
            </div>

            {/* Data rows */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, dayIndex) => (
              <div key={day} className="grid grid-cols-25 gap-1 mb-1">
                <div className="w-12 text-right text-2xs text-text-muted pr-2">
                  {day}
                </div>
                {Array.from({ length: 24 }, (_, hour) => {
                  const data = heatmapData.find(d => d.day === day && d.hour === hour)
                  return (
                    <div
                      key={hour}
                      className="w-8 h-8 rounded cursor-pointer hover:ring-2 hover:ring-brand transition-all"
                      style={{ backgroundColor: data ? getHeatmapColor(data.intensity) : '#252A3D' }}
                      title={`${day} ${hour}:00 - Deviation: ${data ? (data.deviation * 100).toFixed(0) : '0'}%`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4">
          <span className="text-xs text-text-muted">Deviation:</span>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-success" />
            <span className="text-xs text-text-muted">Low</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-warning" />
            <span className="text-xs text-text-muted">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-danger" />
            <span className="text-xs text-text-muted">High</span>
          </div>
        </div>
      </div>

      {/* Section 3 - Alert Frequency Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Alert Frequency</h3>
          <p className="text-sm text-text-muted mb-4">Daily alert count by severity</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={alertFrequencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252A3D" />
                <XAxis dataKey="date" stroke="#6B7280" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <YAxis stroke="#6B7280" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1E2235', border: '1px solid #252A3D', borderRadius: '8px' }} />
                <Bar dataKey="critical" stackId="a" fill="#EF4444" />
                <Bar dataKey="warning" stackId="a" fill="#F59E0B" />
                <Bar dataKey="info" stackId="a" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-danger" />
              <span className="text-xs text-text-muted">Critical</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-warning" />
              <span className="text-xs text-text-muted">Warning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-info" />
              <span className="text-xs text-text-muted">Info</span>
            </div>
          </div>
        </div>

        {/* Section 4 - Patient Status Over Time */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Patient Status Over Time</h3>
          <p className="text-sm text-text-muted mb-4">Patient cohort status evolution</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patientStatusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252A3D" />
                <XAxis dataKey="date" stroke="#6B7280" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <YAxis stroke="#6B7280" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1E2235', border: '1px solid #252A3D', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="critical" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.6} />
                <Area type="monotone" dataKey="warning" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} />
                <Area type="monotone" dataKey="stable" stackId="1" stroke="#10D9A4" fill="#10D9A4" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-success" />
              <span className="text-xs text-text-muted">Stable</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-warning" />
              <span className="text-xs text-text-muted">Warning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-danger" />
              <span className="text-xs text-text-muted">Critical</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 5 - Top Alerts Table */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Top Alert Types</h3>
        <p className="text-sm text-text-muted mb-4">Most common alerts ranked by frequency</p>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-bg-border">
                <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Rank</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Alert Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Count</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Severity</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Frequency</th>
              </tr>
            </thead>
            <tbody>
              {topAlertsData.map((alert, index) => (
                <tr key={alert.type} className="border-b border-bg-border hover:bg-bg-elevated transition-colors">
                  <td className="px-4 py-3">
                    <span className="text-sm font-mono text-brand">#{index + 1}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-text-primary">{alert.type}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-mono text-text-primary">{alert.count}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge severity={alert.severity} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-bg-elevated rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-brand transition-all duration-500"
                          style={{ width: `${(alert.count / topAlertsData[0].count) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-text-muted">
                        {Math.round((alert.count / topAlertsData[0].count) * 100)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
