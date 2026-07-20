import { supabase } from '@/lib/supabase'
import type { VitalReading } from '@/types'

export const vitalsService = {
  /** Latest single reading per patient */
  async getLatest(patientId: string): Promise<VitalReading | null> {
    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('patient_id', patientId)
      .order('timestamp', { ascending: false })
      .limit(1)
      .single()
    if (error) return null
    return data
  },

  /** History for charts — last N readings */
  async getHistory(patientId: string, limit = 100): Promise<VitalReading[]> {
    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('patient_id', patientId)
      .order('timestamp', { ascending: false })
      .limit(limit)
    if (error) throw error
    return (data ?? []).reverse()
  },

  /** Subscribe to live vitals for a patient */
  subscribeToPatient(patientId: string, cb: (reading: VitalReading) => void) {
    return supabase
      .channel(`vitals:${patientId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'vitals', filter: `patient_id=eq.${patientId}` },
        (payload) => cb(payload.new as VitalReading)
      )
      .subscribe()
  },
}
