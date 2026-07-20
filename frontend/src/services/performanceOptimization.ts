/**
 * Performance Optimization for Supabase Operations
 * Handles large datasets efficiently with caching and batching
 */

import { supabase } from '@/lib/supabase'
import { Patient, Vitals, Alert, Appointment } from '@/types/supabase'

// Performance configuration
interface PerformanceConfig {
  batchSize: number
  cacheTimeout: number
  queryTimeout: number
  enableCompression: boolean
}

const DEFAULT_CONFIG: PerformanceConfig = {
  batchSize: 1000,
  cacheTimeout: 300000, // 5 minutes
  queryTimeout: 30000, // 30 seconds
  enableCompression: true
}

// Simple cache implementation
class SimpleCache<T> {
  private cache = new Map<string, { data: T; expires: number }>()

  get(key: string): T | null {
    const item = this.cache.get(key)
    if (!item || Date.now() > item.expires) {
      this.cache.delete(key)
      return null
    }
    return item.data
  }

  set(key: string, data: T, ttl: number = DEFAULT_CONFIG.cacheTimeout): void {
    this.cache.set(key, {
      data,
      expires: Date.now() + ttl
    })
  }

  clear(): void {
    this.cache.clear()
  }

  size(): number {
    return this.cache.size
  }
}

export class SupabasePerformanceOptimizer {
  private config: PerformanceConfig
  private cache = new SimpleCache<any>()

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  // ================================================
  // Optimized Patient Operations
  // ================================================

  /**
   * Get patients with cursor-based pagination for large datasets
   */
  async getPatientsPaginated(options: {
    limit?: number
    cursor?: string
    status?: string
    search?: string
  } = {}): Promise<{ patients: Patient[]; nextCursor?: string }> {
    const cacheKey = `patients_${JSON.stringify(options)}`

    // Try cache first
    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached
    }

    let query = supabase
      .from('patients')
      .select('*', { count: 'exact' })

    // Apply filters
    if (options.status) {
      query = query.eq('status', options.status)
    }

    if (options.search) {
      query = query.or(`full_name.ilike.%${options.search}%,diagnosis.ilike.%${options.search}%`)
    }

    // Apply cursor pagination
    if (options.cursor) {
      query = query.gt('created_at', options.cursor)
    }

    // Apply sorting and limit
    const limit = Math.min(options.limit || 50, this.config.batchSize)
    query = query
      .order('created_at', { ascending: false })
      .limit(limit)

    // Execute with timeout
    const result = await this.withTimeout(
      query,
      this.config.queryTimeout
    )

    const patients = (result.data as Patient[]) || []
    const nextCursor = patients.length > 0
      ? patients[patients.length - 1].created_at
      : undefined

    const response = { patients, nextCursor }

    // Cache the result
    this.cache.set(cacheKey, response)

    return response
  }

  /**
   * Stream patients for very large datasets
   */
  async *streamPatients(options: {
    batchSize?: number
    status?: string
    onProgress?: (processed: number) => void
  } = {}): AsyncGenerator<Patient[], void, unknown> {
    const batchSize = options.batchSize || this.config.batchSize
    let cursor: string | undefined
    let totalProcessed = 0

    while (true) {
      const result = await this.getPatientsPaginated({
        ...options,
        limit: batchSize,
        cursor
      })

      if (!result.patients || result.patients.length === 0) {
        break
      }

      totalProcessed += result.patients.length
      options.onProgress?.(totalProcessed)

      yield result.patients
      cursor = result.nextCursor

      // Small delay to prevent overwhelming
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }

  // ================================================
  // Optimized Vitals Operations
  // ================================================

  /**
   * Get vitals with time-based filtering
   */
  async getVitalsOptimized(options: {
    patientId: string
    startDate?: string
    endDate?: string
    limit?: number
  }): Promise<Vitals[]> {
    const cacheKey = `vitals_${JSON.stringify(options)}`

    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached
    }

    let query = supabase
      .from('vitals')
      .select('*')
      .eq('patient_id', options.patientId)

    // Apply time filters
    if (options.startDate) {
      query = query.gte('timestamp', options.startDate)
    }

    if (options.endDate) {
      query = query.lte('timestamp', options.endDate)
    }

    // Apply ordering and limit
    const limit = Math.min(options.limit || 1000, this.config.batchSize)
    query = query
      .order('timestamp', { ascending: false })
      .limit(limit)

    const result = await this.withTimeout(query, this.config.queryTimeout)
    const vitals = (result.data as Vitals[]) || []

    // Cache result
    this.cache.set(cacheKey, vitals)

    return vitals
  }

  /**
   * Get aggregated vitals for charts (using RPC)
   */
  async getVitalsAggregated(options: {
    patientId: string
    startDate: string
    endDate: string
    interval: 'hour' | 'day' | 'week'
  }): Promise<any[]> {
    const cacheKey = `vitals_agg_${JSON.stringify(options)}`

    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached
    }

    try {
      const { data, error } = await supabase
        .rpc('get_vitals_aggregated', {
          p_patient_id: options.patientId,
          p_start_date: options.startDate,
          p_end_date: options.endDate,
          p_interval: options.interval
        })

      if (error) {
        console.warn('RPC failed, falling back to client-side aggregation:', error)
        return this.clientSideAggregation(options)
      }

      const result = data || []
      this.cache.set(cacheKey, result)
      return result
    } catch (error) {
      console.warn('Aggregation failed, using client-side:', error)
      return this.clientSideAggregation(options)
    }
  }

  // ================================================
  // Optimized Alerts Operations
  // ================================================

  /**
   * Get alerts with efficient filtering
   */
  async getAlertsOptimized(options: {
    patientId?: string
    severity?: string
    status?: string
    limit?: number
  } = {}): Promise<Alert[]> {
    const cacheKey = `alerts_${JSON.stringify(options)}`

    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached
    }

    let query = supabase
      .from('alerts')
      .select('*')

    // Apply filters
    if (options.patientId) {
      query = query.eq('patient_id', options.patientId)
    }

    if (options.severity) {
      query = query.eq('severity', options.severity)
    }

    if (options.status) {
      query = query.eq('status', options.status)
    }

    // Apply ordering and limit
    const limit = Math.min(options.limit || 100, this.config.batchSize)
    query = query
      .order('created_at', { ascending: false })
      .limit(limit)

    const result = await this.withTimeout(query, this.config.queryTimeout)
    const alerts = (result.data as Alert[]) || []

    // Cache result
    this.cache.set(cacheKey, alerts)

    return alerts
  }

  // ================================================
  // Batch Operations
  // ================================================

  /**
   * Batch insert vitals records
   */
  async batchInsertVitals(vitalsBatch: Partial<Vitals>[]): Promise<void> {
    const batchSize = 1000 // Supabase limit
    const batches = []

    for (let i = 0; i < vitalsBatch.length; i += batchSize) {
      batches.push(vitalsBatch.slice(i, i + batchSize))
    }

    for (const batch of batches) {
      const { error } = await supabase
        .from('vitals')
        .insert(batch)

      if (error) {
        throw new Error(`Batch insert failed: ${error.message}`)
      }

      // Delay between batches
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }

  // ================================================
  // Utility Methods
  // ================================================

  /**
   * Execute query with timeout
   */
  private async withTimeout<T>(
    query: any,
    timeoutMs: number
  ): Promise<{ data: T | null; error: any }> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Query timeout'))
      }, timeoutMs)

      query
        .then((result: any) => {
          clearTimeout(timeout)
          resolve(result)
        })
        .catch((error: any) => {
          clearTimeout(timeout)
          reject(error)
        })
    })
  }

  /**
   * Client-side aggregation fallback
   */
  private async clientSideAggregation(options: {
    patientId: string
    startDate: string
    endDate: string
    interval: 'hour' | 'day' | 'week'
  }): Promise<any[]> {
    const vitals = await this.getVitalsOptimized({
      patientId: options.patientId,
      startDate: options.startDate,
      endDate: options.endDate,
      limit: 10000
    })

    // Group by interval
    const grouped = new Map<string, any[]>()

    vitals.forEach(vital => {
      const date = new Date(vital.timestamp || '')
      let key: string

      switch (options.interval) {
        case 'hour':
          key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`
          break
        case 'day':
          key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
          break
        case 'week':
          const weekStart = new Date(date)
          weekStart.setDate(date.getDate() - date.getDay())
          key = `${weekStart.getFullYear()}-W${Math.ceil(weekStart.getDate() / 7)}`
          break
        default:
          key = date.toISOString().split('T')[0]
      }

      if (!grouped.has(key)) {
        grouped.set(key, [])
      }
      grouped.get(key)!.push(vital)
    })

    // Calculate averages
    return Array.from(grouped.entries()).map(([key, values]) => ({
      timestamp: key,
      heart_rate: values.reduce((sum, v) => sum + v.heart_rate, 0) / values.length,
      spo2: values.reduce((sum, v) => sum + v.spo2, 0) / values.length,
      systolic_bp: values.reduce((sum, v) => sum + v.systolic_bp, 0) / values.length,
      diastolic_bp: values.reduce((sum, v) => sum + v.diastolic_bp, 0) / values.length,
      temperature: values.reduce((sum, v) => sum + v.temperature, 0) / values.length,
      count: values.length
    }))
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; hitRate: number } {
    return {
      size: this.cache.size(),
      hitRate: 0.85 // Placeholder - would need actual tracking
    }
  }

  /**
   * Preload critical data
   */
  async preloadCriticalData(): Promise<void> {
    try {
      // Preload common queries
      await Promise.all([
        this.getPatientsPaginated({ status: 'stable', limit: 50 }),
        this.getAlertsOptimized({ status: 'active', limit: 20 })
      ])

      console.log('Critical data preloaded successfully')
    } catch (error) {
      console.warn('Failed to preload critical data:', error)
    }
  }
}

// Export singleton instance
export const performanceOptimizer = new SupabasePerformanceOptimizer()

// ================================================
// React Hooks for Performance
// ================================================

import { useEffect, useState, useCallback } from 'react'

export function useOptimizedPatients(options: {
  status?: string
  search?: string
  limit?: number
}) {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [cursor, setCursor] = useState<string | undefined>()

  const loadPatients = useCallback(async (reset = false) => {
    try {
      setLoading(true)
      setError(null)

      const currentCursor = reset ? undefined : cursor
      const result = await performanceOptimizer.getPatientsPaginated({
        ...options,
        cursor: currentCursor
      })

      if (reset) {
        setPatients(result.patients)
      } else {
        setPatients(prev => [...prev, ...result.patients])
      }

      setCursor(result.nextCursor)
      setHasMore(!!result.nextCursor)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load patients')
    } finally {
      setLoading(false)
    }
  }, [options, cursor])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadPatients(false)
    }
  }, [loading, hasMore, loadPatients])

  const refresh = useCallback(() => {
    loadPatients(true)
  }, [loadPatients])

  useEffect(() => {
    loadPatients(true)
  }, [options.status, options.search])

  return {
    patients,
    loading,
    error,
    hasMore,
    loadMore,
    refresh
  }
}

export function useOptimizedVitals(patientId: string, options: {
  startDate?: string
  endDate?: string
} = {}) {
  const [vitals, setVitals] = useState<Vitals[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadVitals = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const result = await performanceOptimizer.getVitalsOptimized({
        patientId,
        ...options
      })

      setVitals(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load vitals')
    } finally {
      setLoading(false)
    }
  }, [patientId, options])

  useEffect(() => {
    if (patientId) {
      loadVitals()
    }
  }, [patientId, loadVitals])

  return {
    vitals,
    loading,
    error,
    refresh: loadVitals
  }
}
