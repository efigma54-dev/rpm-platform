import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { VitalReading } from '@/types'

interface RealtimeVitalsReturn {
  vitals: VitalReading[]
  isConnected: boolean
  error: string | null
}

export function useRealtimeVitals(patientId?: string): RealtimeVitalsReturn {
  const [vitals, setVitals] = useState<VitalReading[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!patientId) return

    // Fetch initial vitals for the patient
    const fetchInitialVitals = async () => {
      try {
        const { data, error } = await supabase
          .from('vitals')
          .select('*')
          .eq('patient_id', patientId)
          .order('timestamp', { ascending: false })
          .limit(50)

        if (error) throw error
        setVitals(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch vitals')
      }
    }

    fetchInitialVitals()

    // Set up real-time subscription
    const channel = supabase
      .channel(`vitals:${patientId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'vitals',
          filter: `patient_id=eq.${patientId}`
        },
        (payload: any) => {
          const newVital = payload.new as VitalReading
          setVitals(prev => [newVital, ...prev.slice(0, 49)]) // Keep last 50 readings
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'vitals',
          filter: `patient_id=eq.${patientId}`
        },
        (payload: any) => {
          const updatedVital = payload.new as VitalReading
          setVitals(prev =>
            prev.map(vital =>
              vital.id === updatedVital.id ? updatedVital : vital
            )
          )
        }
      )
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true)
          setError(null)
        } else if (status === 'CHANNEL_ERROR') {
          setIsConnected(false)
          setError('Connection error')
        }
      })

    // Cleanup
    return () => {
      supabase.removeChannel(channel)
      setIsConnected(false)
    }
  }, [patientId])

  return { vitals, isConnected, error }
}
