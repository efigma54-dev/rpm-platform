import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { alertsService } from '@/services/alerts'
import { useUIStore } from '@/store/uiStore'
import type { Alert } from '@/types'

export function useActiveAlerts() {
  const setActiveAlerts = useUIStore((s) => s.setActiveAlerts)
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['alerts', 'active'],
    queryFn: alertsService.getActive,
    refetchInterval: 10000,
  })

  useEffect(() => {
    if (query.data) setActiveAlerts(query.data.length)
  }, [query.data, setActiveAlerts])

  useEffect(() => {
    const channel = alertsService.subscribeToAlerts((alert: Alert) => {
      queryClient.setQueryData<Alert[]>(['alerts', 'active'], (old = []) => [alert, ...old])
    })
    return () => { channel.unsubscribe() }
  }, [queryClient])

  return query
}
