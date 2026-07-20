/**
 * SettingsPage — admin-only configuration panel
 * Reference: Vercel project settings, Linear workspace settings
 * Layout: sidebar nav within page (General · Thresholds · Notifications · Team · Danger Zone)
 */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Bell, Users, Shield, Database, AlertTriangle, Save, X, Plus, Mail, Phone, Key, Trash2, RefreshCw, CheckCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'

export default function SettingsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'general' | 'thresholds' | 'notifications' | 'team' | 'danger'>('general')
  const [loading, setLoading] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')

  // General settings
  const [generalSettings, setGeneralSettings] = useState({
    hospitalName: 'MediPulse Hospital',
    timezone: 'UTC',
    language: 'en',
    logo: null
  })

  // Threshold settings
  const [thresholds, setThresholds] = useState({
    heart_rate: { warnLow: 60, warnHigh: 100, critLow: 40, critHigh: 120 },
    spo2: { warnLow: 95, warnHigh: 100, critLow: 90, critHigh: 100 },
    systolic_bp: { warnLow: 90, warnHigh: 140, critLow: 80, critHigh: 160 },
    diastolic_bp: { warnLow: 60, warnHigh: 90, critLow: 50, critHigh: 100 },
    temperature: { warnLow: 36.1, warnHigh: 37.2, critLow: 35.5, critHigh: 38.5 },
    respiratory_rate: { warnLow: 12, warnHigh: 18, critLow: 8, critHigh: 25 }
  })

  // Notification settings
  const [notifications, setNotifications] = useState({
    email: {
      critical: true,
      warning: true,
      info: false
    },
    sms: {
      critical: true,
      warning: false,
      info: false
    },
    inApp: {
      critical: true,
      warning: true,
      info: true
    }
  })

  // Team members
  const [teamMembers, setTeamMembers] = useState([
    { id: '1', name: 'Dr. Sarah Johnson', email: 'sarah@medipulse.com', role: 'admin', status: 'active', lastActive: '2 hours ago' },
    { id: '2', name: 'Dr. Michael Chen', email: 'michael@medipulse.com', role: 'doctor', status: 'active', lastActive: '5 minutes ago' },
    { id: '3', name: 'Nurse Emily Davis', email: 'emily@medipulse.com', role: 'nurse', status: 'active', lastActive: '1 hour ago' },
    { id: '4', name: 'Admin James Wilson', email: 'james@medipulse.com', role: 'admin', status: 'inactive', lastActive: '3 days ago' }
  ])

  // Invite form
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'doctor'
  })

  const handleSave = async (section: string) => {
    setLoading(true)
    setSaveStatus('saving')

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Save to localStorage for demo
      const settingsData = {
        general: generalSettings,
        thresholds,
        notifications,
        teamMembers
      }
      localStorage.setItem(`settings_${section}`, JSON.stringify(settingsData[section as keyof typeof settingsData]))

      setSaveStatus('success')
      setTimeout(() => setSaveStatus('idle'), 2000)
    } catch (error) {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 2000)
    } finally {
      setLoading(false)
    }
  }

  const handleInvite = async () => {
    if (!inviteForm.email) return

    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      const newMember = {
        id: Date.now().toString(),
        name: inviteForm.email.split('@')[0],
        email: inviteForm.email,
        role: inviteForm.role,
        status: 'pending',
        lastActive: 'Just now'
      }

      setTeamMembers(prev => [...prev, newMember])
      setInviteForm({ email: '', role: 'doctor' })

      // Show success message
      alert('Invitation sent successfully!')
    } catch (error) {
      alert('Failed to send invitation')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveMember = (id: string) => {
    if (confirm('Are you sure you want to remove this team member?')) {
      setTeamMembers(prev => prev.filter(member => member.id !== id))
    }
  }

  const handleResetThresholds = () => {
    if (confirm('Are you sure you want to reset all thresholds to default values?')) {
      setThresholds({
        heart_rate: { warnLow: 60, warnHigh: 100, critLow: 40, critHigh: 120 },
        spo2: { warnLow: 95, warnHigh: 100, critLow: 90, critHigh: 100 },
        systolic_bp: { warnLow: 90, warnHigh: 140, critLow: 80, critHigh: 160 },
        diastolic_bp: { warnLow: 60, warnHigh: 90, critLow: 50, critHigh: 100 },
        temperature: { warnLow: 36.1, warnHigh: 37.2, critLow: 35.5, critHigh: 38.5 },
        respiratory_rate: { warnLow: 12, warnHigh: 18, critLow: 8, critHigh: 25 }
      })
    }
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'thresholds', label: 'Thresholds', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'danger', label: 'Danger Zone', icon: AlertTriangle }
  ] as const

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-text-primary">Settings</h1>
        <p className="text-xs text-text-muted">Manage your hospital configuration and team</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Navigation */}
        <div className="w-64">
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                  activeTab === tab.id
                    ? 'bg-brand/10 text-brand'
                    : 'text-text-muted hover:text-text-primary hover:bg-bg-elevated'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {/* Save Status Indicator */}
          {saveStatus !== 'idle' && (
            <div className={cn(
              'mb-4 p-3 rounded-lg flex items-center gap-2',
              saveStatus === 'success' ? 'bg-success/10 text-success' :
                saveStatus === 'error' ? 'bg-danger/10 text-danger' :
                  'bg-brand/10 text-brand'
            )}>
              {saveStatus === 'success' && <CheckCircle className="w-4 h-4" />}
              {saveStatus === 'error' && <X className="w-4 h-4" />}
              {saveStatus === 'saving' && <RefreshCw className="w-4 h-4 animate-spin" />}
              <span className="text-sm font-medium">
                {saveStatus === 'success' ? 'Changes saved successfully' :
                  saveStatus === 'error' ? 'Failed to save changes' :
                    'Saving changes...'}
              </span>
            </div>
          )}

          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-6">General Settings</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Hospital Name
                  </label>
                  <input
                    type="text"
                    value={generalSettings.hospitalName}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, hospitalName: e.target.value }))}
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Timezone
                  </label>
                  <select
                    value={generalSettings.timezone}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, timezone: e.target.value }))}
                    className="input"
                  >
                    <option value="UTC">UTC</option>
                    <option value="EST">Eastern Time</option>
                    <option value="PST">Pacific Time</option>
                    <option value="CST">Central Time</option>
                    <option value="MST">Mountain Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Language
                  </label>
                  <select
                    value={generalSettings.language}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, language: e.target.value }))}
                    className="input"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Hospital Logo
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg bg-bg-elevated border border-bg-border flex items-center justify-center">
                      <Settings className="w-8 h-8 text-text-muted" />
                    </div>
                    <button className="btn-secondary">
                      Upload Logo
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-bg-border">
                <button
                  onClick={() => handleSave('general')}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* Thresholds Tab */}
          {activeTab === 'thresholds' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-text-primary">Vital Thresholds</h2>
                <button
                  onClick={handleResetThresholds}
                  className="btn-ghost text-sm"
                >
                  Reset to Default
                </button>
              </div>

              <div className="space-y-6">
                {Object.entries(thresholds).map(([vital, values]) => (
                  <div key={vital} className="border border-bg-border rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-text-primary mb-4 capitalize">
                      {vital.replace('_', ' ')}
                    </h3>

                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <label className="block text-2xs text-text-muted mb-1">Warning Low</label>
                        <input
                          type="number"
                          value={values.warnLow}
                          onChange={(e) => setThresholds(prev => ({
                            ...prev,
                            [vital]: { ...prev[vital as keyof typeof thresholds], warnLow: parseFloat(e.target.value) }
                          }))}
                          className="input text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-2xs text-text-muted mb-1">Warning High</label>
                        <input
                          type="number"
                          value={values.warnHigh}
                          onChange={(e) => setThresholds(prev => ({
                            ...prev,
                            [vital]: { ...prev[vital as keyof typeof thresholds], warnHigh: parseFloat(e.target.value) }
                          }))}
                          className="input text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-2xs text-text-muted mb-1">Critical Low</label>
                        <input
                          type="number"
                          value={values.critLow}
                          onChange={(e) => setThresholds(prev => ({
                            ...prev,
                            [vital]: { ...prev[vital as keyof typeof thresholds], critLow: parseFloat(e.target.value) }
                          }))}
                          className="input text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-2xs text-text-muted mb-1">Critical High</label>
                        <input
                          type="number"
                          value={values.critHigh}
                          onChange={(e) => setThresholds(prev => ({
                            ...prev,
                            [vital]: { ...prev[vital as keyof typeof thresholds], critHigh: parseFloat(e.target.value) }
                          }))}
                          className="input text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-bg-border">
                <button
                  onClick={() => handleSave('thresholds')}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-6">Notification Settings</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Notifications
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(notifications.email).map(([severity, enabled]) => (
                      <div key={severity} className="flex items-center justify-between">
                        <span className="text-sm text-text-primary capitalize">{severity}</span>
                        <button
                          onClick={() => setNotifications(prev => ({
                            ...prev,
                            email: { ...prev.email, [severity]: !enabled }
                          }))}
                          className={cn(
                            'w-12 h-6 rounded-full transition-colors',
                            enabled ? 'bg-brand' : 'bg-bg-border'
                          )}
                        >
                          <div className={cn(
                            'w-5 h-5 bg-white rounded-full transition-transform',
                            enabled ? 'translate-x-6' : 'translate-x-0.5'
                          )} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    SMS Notifications
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(notifications.sms).map(([severity, enabled]) => (
                      <div key={severity} className="flex items-center justify-between">
                        <span className="text-sm text-text-primary capitalize">{severity}</span>
                        <button
                          onClick={() => setNotifications(prev => ({
                            ...prev,
                            sms: { ...prev.sms, [severity]: !enabled }
                          }))}
                          className={cn(
                            'w-12 h-6 rounded-full transition-colors',
                            enabled ? 'bg-brand' : 'bg-bg-border'
                          )}
                        >
                          <div className={cn(
                            'w-5 h-5 bg-white rounded-full transition-transform',
                            enabled ? 'translate-x-6' : 'translate-x-0.5'
                          )} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    In-App Notifications
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(notifications.inApp).map(([severity, enabled]) => (
                      <div key={severity} className="flex items-center justify-between">
                        <span className="text-sm text-text-primary capitalize">{severity}</span>
                        <button
                          onClick={() => setNotifications(prev => ({
                            ...prev,
                            inApp: { ...prev.inApp, [severity]: !enabled }
                          }))}
                          className={cn(
                            'w-12 h-6 rounded-full transition-colors',
                            enabled ? 'bg-brand' : 'bg-bg-border'
                          )}
                        >
                          <div className={cn(
                            'w-5 h-5 bg-white rounded-full transition-transform',
                            enabled ? 'translate-x-6' : 'translate-x-0.5'
                          )} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-bg-border">
                <button
                  onClick={() => handleSave('notifications')}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* Team Tab */}
          {activeTab === 'team' && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-6">Team Management</h2>

              {/* Invite Form */}
              <div className="border border-bg-border rounded-lg p-4 mb-6">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Invite Team Member</h3>
                <div className="flex gap-3">
                  <input
                    type="email"
                    placeholder="Email address"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, email: e.target.value }))}
                    className="input flex-1"
                  />
                  <select
                    value={inviteForm.role}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, role: e.target.value }))}
                    className="input"
                  >
                    <option value="admin">Admin</option>
                    <option value="doctor">Doctor</option>
                    <option value="nurse">Nurse</option>
                    <option value="patient">Patient</option>
                  </select>
                  <button
                    onClick={handleInvite}
                    disabled={!inviteForm.email || loading}
                    className="btn-primary"
                  >
                    {loading ? 'Inviting...' : 'Invite'}
                  </button>
                </div>
              </div>

              {/* Team Members List */}
              <div className="space-y-3">
                {teamMembers.map(member => (
                  <div key={member.id} className="flex items-center justify-between p-4 border border-bg-border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-brand" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">{member.name}</p>
                        <p className="text-2xs text-text-muted">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={member.role as any} />
                      <span className="text-2xs text-text-muted">{member.lastActive}</span>
                      <button
                        onClick={() => handleRemoveMember(member.id)}
                        className="btn-ghost p-2 text-danger hover:bg-danger/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-bg-border">
                <button
                  onClick={() => handleSave('team')}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* Danger Zone Tab */}
          {activeTab === 'danger' && (
            <div className="card p-6 border-danger/20">
              <h2 className="text-lg font-semibold text-text-primary mb-2 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-danger" />
                Danger Zone
              </h2>
              <p className="text-sm text-text-muted mb-6">
                Irreversible and destructive actions. Proceed with caution.
              </p>

              <div className="space-y-4">
                <div className="border border-bg-border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">Reset All Thresholds</h3>
                      <p className="text-2xs text-text-muted mt-1">
                        Reset all vital thresholds to default values
                      </p>
                    </div>
                    <button
                      onClick={handleResetThresholds}
                      className="btn-secondary text-sm"
                    >
                      Reset Thresholds
                    </button>
                  </div>
                </div>

                <div className="border border-bg-border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">Clear All Data</h3>
                      <p className="text-2xs text-text-muted mt-1">
                        Permanently delete all patient data and settings
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete all data? This action cannot be undone.')) {
                          alert('Data cleared successfully (demo)')
                        }
                      }}
                      className="btn-danger text-sm"
                    >
                      Clear All Data
                    </button>
                  </div>
                </div>

                <div className="border border-bg-border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">Export Data</h3>
                      <p className="text-2xs text-text-muted mt-1">
                        Download all patient data and settings
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        alert('Export functionality coming soon!')
                      }}
                      className="btn-secondary text-sm"
                    >
                      Export Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
