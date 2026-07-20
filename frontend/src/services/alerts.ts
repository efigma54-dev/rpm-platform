import { supabase } from '@/lib/supabase'
import type { Alert } from '@/types'

export const alertsService = {
  async getActive(): Promise<Alert[]> {
    const { data, error } = await supabase
      .from('alerts')
      .select('*, patients(full_name)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data ?? []).map((a: any) => ({
      ...a,
      patient_name: a.patients?.full_name,
    }))
  },

  async acknowledge(id: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('alerts')
      .update({ status: 'acknowledged', acknowledged_by: userId, acknowledged_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  },

  async resolve(id: string): Promise<void> {
    const { error } = await supabase
      .from('alerts')
      .update({ status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  },

  subscribeToAlerts(cb: (alert: Alert) => void) {
    return supabase
      .channel('alerts:active')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => cb(payload.new as Alert)
      )
      .subscribe()
  },
}
