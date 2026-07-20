/**
 * PatientsPageSupabase — comprehensive patient management page using Supabase
 * Features: search, filters, grid/table views, pagination, add patient modal
 */
import { useState, useEffect } from 'react'
import { Search, LayoutGrid, List, Plus, X, Users, ChevronLeft, ChevronRight, Eye, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PatientGridCardSupabase } from '@/components/dashboard/PatientGridCardSupabase'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import SupabaseService from '@/services/supabaseService'
import { Patient, PatientStatus, PatientCreate, Vitals, Gender } from '@/types/supabase'

const ITEMS_PER_PAGE = 10

export default function PatientsPageSupabase() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [vitals, setVitals] = useState<Vitals[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | PatientStatus>('all' as any)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [newPatient, setNewPatient] = useState<Partial<PatientCreate>>({})

  // Load patients and vitals on mount
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const patientsData = await SupabaseService.getPatients(0, 1000)
      setPatients(patientsData)
      // Load vitals for all patients
      const vitalsPromises = patientsData.slice(0, 20).map(patient =>
        SupabaseService.getLatestVitals(patient.id!)
      )
      const vitalsResults = await Promise.all(vitalsPromises)
      setVitals(vitalsResults.filter(Boolean) as Vitals[])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filter patients based on search and status
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = searchQuery === '' ||
      patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.room_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Pagination
  const totalPages = Math.ceil(filteredPatients.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedPatients = filteredPatients.slice(startIndex, endIndex)

  const handleAddPatient = async () => {
    try {
      const patientData: PatientCreate = {
        full_name: newPatient.full_name || '',
        date_of_birth: newPatient.date_of_birth || '',
        gender: newPatient.gender || Gender.MALE,
        blood_type: newPatient.blood_type || 'O+',
        status: newPatient.status || PatientStatus.STABLE,
        room_number: newPatient.room_number || '',
        diagnosis: newPatient.diagnosis || '',
        admission_date: new Date().toISOString().split('T')[0],
        contact_phone: newPatient.contact_phone,
        emergency_contact: newPatient.emergency_contact,
      }

      await SupabaseService.createPatient(patientData)
      setShowAddModal(false)
      setNewPatient({})
      setShowToast(true)
      setTimeout(() => setShowToast(false), 2500)
      loadData() // Reload data
    } catch (error) {
      console.error('Error adding patient:', error)
      alert('Error adding patient. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-full p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    )
  }

  return (
    <div className="min-h-full p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Patients</h1>
          <span className="ml-3 px-2 py-1 rounded-md bg-bg-elevated text-2xs text-text-muted font-mono">
            {filteredPatients.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex items-center bg-bg-card border border-bg-border rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-1.5 rounded-lg text-xs font-medium transition-all',
                viewMode === 'grid'
                  ? 'bg-bg-elevated text-text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-secondary'
              )}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'p-1.5 rounded-lg text-xs font-medium transition-all',
                viewMode === 'table'
                  ? 'bg-bg-elevated text-text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-secondary'
              )}
            >
              <List size={14} />
            </button>
          </div>
          {/* Add Patient button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary text-xs flex items-center gap-2"
          >
            <Plus size={14} />
            Add Patient
          </button>
        </div>
      </div>

      {/* Search + Filter Bar */}
      <div className="sticky top-0 bg-bg-primary/80 backdrop-blur pt-2 pb-3 z-10">
        <div className="mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" size={16} />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-full"
            />
          </div>
        </div>

        {/* Filter chips */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {(['all', PatientStatus.STABLE, PatientStatus.WARNING, PatientStatus.CRITICAL] as const).map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status as any)}
                className={cn(
                  'text-2xs px-3 py-1 rounded-full border transition-all',
                  statusFilter === status
                    ? 'bg-brand-muted border border-brand/40 text-brand-light'
                    : 'bg-bg-elevated border border-bg-border text-text-muted hover:bg-bg-card'
                )}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
          <div className="text-2xs text-text-muted">
            Showing {startIndex + 1}–{Math.min(endIndex, filteredPatients.length)} of {filteredPatients.length} patients
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {paginatedPatients.map(patient => (
            <PatientGridCardSupabase
              key={patient.id}
              patient={patient}
              vital={vitals.find(v => v.patient_id === patient.id)}
            />
          ))}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="bg-bg-card border border-bg-border rounded-2xl overflow-hidden mb-6">
          <table className="w-full">
            <thead className="bg-bg-card sticky top-[88px]">
              <tr>
                {['Name', 'Room', 'Status', 'HR', 'SpO₂', 'Temp', 'Admitted', 'Actions'].map(header => (
                  <th key={header} className="cursor-pointer flex items-center gap-1 px-4 py-3 text-xs font-medium text-text-primary hover:bg-bg-elevated transition-colors">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedPatients.map(patient => (
                <tr key={patient.id} className="hover:bg-bg-elevated border-b border-bg-border transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-semibold bg-bg-elevated">
                        {patient.full_name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-sm text-text-primary">{patient.full_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-text-secondary">{patient.room_number || '-'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={patient.status} />
                  </td>
                  <td className="px-4 py-3">
                    {(() => {
                      const vital = vitals.find(v => v.patient_id === patient.id)
                      if (!vital) return '-'
                      const color = vital.heart_rate > 100 ? '#EF4444' : vital.heart_rate < 60 ? '#F59E0B' : '#10D9A4'
                      return <span className="text-xs font-mono" style={{ color }}>{vital.heart_rate}</span>
                    })()}
                  </td>
                  <td className="px-4 py-3">
                    {(() => {
                      const vital = vitals.find(v => v.patient_id === patient.id)
                      if (!vital) return '-'
                      const color = vital.spo2 < 90 ? '#EF4444' : vital.spo2 > 100 ? '#F59E0B' : '#10D9A4'
                      return <span className="text-xs font-mono" style={{ color }}>{vital.spo2}%</span>
                    })()}
                  </td>
                  <td className="px-4 py-3">
                    {(() => {
                      const vital = vitals.find(v => v.patient_id === patient.id)
                      if (!vital) return '-'
                      const color = vital.temperature > 37.5 ? '#EF4444' : vital.temperature < 36.1 ? '#F59E0B' : '#10D9A4'
                      return <span className="text-xs font-mono" style={{ color }}>{vital.temperature.toFixed(1)}°C</span>
                    })()}
                  </td>
                  <td className="px-4 py-3 text-sm text-text-secondary">
                    {new Date(patient.admission_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => window.location.href = `/patients/${patient.id}`}
                      className="text-text-muted hover:text-text-primary transition-colors"
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {paginatedPatients.length === 0 && (
        <EmptyState
          icon={Users}
          title="No patients found"
          subtitle="Try adjusting your search or clearing filter"
          action={
            <button
              className="btn-secondary text-xs mt-2"
              onClick={() => { setSearchQuery(''); setStatusFilter('all' as any) }}
            >
              Clear filters
            </button>
          }
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-2xs text-text-muted">
            Showing {startIndex + 1}–{Math.min(endIndex, filteredPatients.length)} of {filteredPatients.length} patients
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className={cn(
                'px-2.5 py-1 text-xs rounded-lg transition-all',
                currentPage === 1 ? 'opacity-40 cursor-not-allowed' : 'bg-bg-elevated text-text-muted hover:bg-bg-card'
              )}
            >
              <ChevronLeft size={12} />
            </button>

            {/* Page numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={cn(
                  'px-2.5 py-1 text-xs rounded-lg transition-all',
                  currentPage === page
                    ? 'bg-brand text-white'
                    : 'bg-bg-elevated text-text-muted hover:bg-bg-card'
                )}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className={cn(
                'px-2.5 py-1 text-xs rounded-lg transition-all',
                currentPage === totalPages ? 'opacity-40 cursor-not-allowed' : 'bg-bg-elevated text-text-muted hover:bg-bg-card'
              )}
            >
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Add Patient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="w-full max-w-md bg-bg-secondary border border-bg-border rounded-2xl p-6 shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-text-primary">Add New Patient</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-text-muted hover:text-text-primary transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="Full Name"
                value={newPatient.full_name || ''}
                onChange={(e) => setNewPatient(prev => ({ ...prev, full_name: e.target.value }))}
                className="input col-span-2"
              />
              <input
                type="date"
                placeholder="Date of Birth"
                value={newPatient.date_of_birth || ''}
                onChange={(e) => setNewPatient(prev => ({ ...prev, date_of_birth: e.target.value }))}
                className="input"
              />
              <select
                value={newPatient.gender || 'male'}
                onChange={(e) => setNewPatient(prev => ({ ...prev, gender: e.target.value as any }))}
                className="input"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <select
                value={newPatient.blood_type || 'O+'}
                onChange={(e) => setNewPatient(prev => ({ ...prev, blood_type: e.target.value }))}
                className="input"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
              <input
                type="text"
                placeholder="Room Number"
                value={newPatient.room_number || ''}
                onChange={(e) => setNewPatient(prev => ({ ...prev, room_number: e.target.value }))}
                className="input"
              />
              <select
                value={newPatient.status || PatientStatus.STABLE}
                onChange={(e) => setNewPatient(prev => ({ ...prev, status: e.target.value as any }))}
                className="input"
              >
                <option value={PatientStatus.STABLE}>Stable</option>
                <option value={PatientStatus.WARNING}>Warning</option>
                <option value={PatientStatus.CRITICAL}>Critical</option>
                <option value={PatientStatus.INACTIVE}>Inactive</option>
              </select>
              <textarea
                placeholder="Diagnosis"
                value={newPatient.diagnosis || ''}
                onChange={(e) => setNewPatient(prev => ({ ...prev, diagnosis: e.target.value }))}
                rows={2}
                className="input col-span-2 resize-none"
              />
              <input
                type="text"
                placeholder="Emergency Contact"
                value={newPatient.emergency_contact || ''}
                onChange={(e) => setNewPatient(prev => ({ ...prev, emergency_contact: e.target.value }))}
                className="input col-span-2"
              />
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="btn-ghost text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleAddPatient}
                className="btn-primary text-xs"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 bg-bg-elevated border border-success/20 rounded-xl px-4 py-3 text-xs text-success flex items-center gap-2 animate-slide-in">
          <span className="w-4 h-4 rounded-full bg-success flex items-center justify-center">
            <span className="text-white text-xs">✓</span>
          </span>
          Patient added successfully
        </div>
      )}
    </div>
  )
}
