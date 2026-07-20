/**
 * Supabase Realtime Subscriptions Hook
 * Handles real-time data updates for live dashboard functionality
 */

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Patient, Vitals, Alert } from '@/types/supabase'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

// Generic payload type for all tables
type GenericPayload = RealtimePostgresChangesPayload<Record<string, any>>

export interface RealtimeSubscription {
  unsubscribe: () => void
  isConnected: boolean
}

export function useSupabaseRealtime() {
  const [isConnected, setIsConnected] = useState(false)
  const [subscriptions, setSubscriptions] = useState<Map<string, any>>(new Map())

  const subscribeToPatients = useCallback((
    callback: (payload: GenericPayload) => void
  ): RealtimeSubscription => {
    const subscriptionKey = 'patients'

    const subscription = supabase
      .channel(`${subscriptionKey}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'patients'
        },
        (payload) => callback(payload)
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED')
      })

    setSubscriptions(prev => new Map(prev).set(subscriptionKey, subscription))

    return {
      unsubscribe: () => {
        subscription.unsubscribe()
        setSubscriptions(prev => {
          const newMap = new Map(prev)
          newMap.delete(subscriptionKey)
          return newMap
        })
      },
      isConnected: isConnected
    }
  }, [isConnected])

  const subscribeToVitals = useCallback((
    patientId: string,
    callback: (payload: GenericPayload) => void
  ): RealtimeSubscription => {
    const subscriptionKey = `vitals_${patientId}`

    const subscription = supabase
      .channel(`${subscriptionKey}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'vitals',
          filter: `patient_id=eq.${patientId}`
        },
        (payload) => callback(payload)
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED')
      })

    setSubscriptions(prev => new Map(prev).set(subscriptionKey, subscription))

    return {
      unsubscribe: () => {
        subscription.unsubscribe()
        setSubscriptions(prev => {
          const newMap = new Map(prev)
          newMap.delete(subscriptionKey)
          return newMap
        })
      },
      isConnected: isConnected
    }
  }, [isConnected])

  const subscribeToAlerts = useCallback((
    callback: (payload: GenericPayload) => void
  ): RealtimeSubscription => {
    const subscriptionKey = 'alerts'

    const subscription = supabase
      .channel(`${subscriptionKey}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alerts'
        },
        (payload) => callback(payload)
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED')
      })

    setSubscriptions(prev => new Map(prev).set(subscriptionKey, subscription))

    return {
      unsubscribe: () => {
        subscription.unsubscribe()
        setSubscriptions(prev => {
          const newMap = new Map(prev)
          newMap.delete(subscriptionKey)
          return newMap
        })
      },
      isConnected: isConnected
    }
  }, [isConnected])

  const subscribeToPatientAlerts = useCallback((
    patientId: string,
    callback: (payload: GenericPayload) => void
  ): RealtimeSubscription => {
    const subscriptionKey = `alerts_${patientId}`

    const subscription = supabase
      .channel(`${subscriptionKey}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alerts',
          filter: `patient_id=eq.${patientId}`
        },
        (payload) => callback(payload)
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED')
      })

    setSubscriptions(prev => new Map(prev).set(subscriptionKey, subscription))

    return {
      unsubscribe: () => {
        subscription.unsubscribe()
        setSubscriptions(prev => {
          const newMap = new Map(prev)
          newMap.delete(subscriptionKey)
          return newMap
        })
      },
      isConnected: isConnected
    }
  }, [isConnected])

  // Cleanup all subscriptions on unmount
  useEffect(() => {
    return () => {
      subscriptions.forEach((subscription) => {
        subscription.unsubscribe()
      })
    }
  }, [subscriptions])

  return {
    isConnected,
    subscribeToPatients,
    subscribeToVitals,
    subscribeToAlerts,
    subscribeToPatientAlerts,
    unsubscribeAll: () => {
      subscriptions.forEach((subscription) => {
        subscription.unsubscribe()
      })
      setSubscriptions(new Map())
    }
  }
}

// Individual hooks for specific use cases
export function useRealtimePatients(
  onPatientChange: (payload: GenericPayload) => void
) {
  const { subscribeToPatients } = useSupabaseRealtime()

  useEffect(() => {
    const { unsubscribe } = subscribeToPatients(onPatientChange)
    return unsubscribe
  }, [subscribeToPatients, onPatientChange])
}

export function useRealtimeVitals(
  patientId: string,
  onVitalsChange: (payload: GenericPayload) => void
) {
  const { subscribeToVitals } = useSupabaseRealtime()

  useEffect(() => {
    if (!patientId) return

    const { unsubscribe } = subscribeToVitals(patientId, onVitalsChange)
    return unsubscribe
  }, [subscribeToVitals, patientId, onVitalsChange])
}

export function useRealtimeAlerts(
  onAlertChange: (payload: GenericPayload) => void
) {
  const { subscribeToAlerts } = useSupabaseRealtime()

  useEffect(() => {
    const { unsubscribe } = subscribeToAlerts(onAlertChange)
    return unsubscribe
  }, [subscribeToAlerts, onAlertChange])
}

export function useRealtimePatientAlerts(
  patientId: string,
  onAlertChange: (payload: GenericPayload) => void
) {
  const { subscribeToPatientAlerts } = useSupabaseRealtime()

  useEffect(() => {
    if (!patientId) return

    const { unsubscribe } = subscribeToPatientAlerts(patientId, onAlertChange)
    return unsubscribe
  }, [subscribeToPatientAlerts, patientId, onAlertChange])
}
