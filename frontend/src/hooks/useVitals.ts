import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { vitalsService } from '@/services/vitals'
import type { VitalReading } from '@/types'

export function useLatestVitals(patientId: string) {
  return useQuery({
    queryKey: ['vitals', 'latest', patientId],
    queryFn: () => vitalsService.getLatest(patientId),
    refetchInterval: 5000,
    enabled: !!patientId,
  })
}

export function useVitalsHistory(patientId: string, limit = 100) {
  return useQuery({
    queryKey: ['vitals', 'history', patientId, limit],
    queryFn: () => vitalsService.getHistory(patientId, limit),
    enabled: !!patientId,
  })
}

export function useLiveVitals(patientId: string) {
  const [liveReading, setLiveReading] = useState<VitalReading | null>(null)

  useEffect(() => {
    if (!patientId) return
    const channel = vitalsService.subscribeToPatient(patientId, setLiveReading)
    return () => { channel.unsubscribe() }
  }, [patientId])

  return liveReading
}
