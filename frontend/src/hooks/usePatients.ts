import { useQuery } from '@tanstack/react-query'
import { patientService } from '@/services/patients'

export function usePatients() {
  return useQuery({
    queryKey: ['patients'],
    queryFn: patientService.getAll,
    staleTime: 30000,
  })
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: ['patients', id],
    queryFn: () => patientService.getById(id),
    enabled: !!id,
  })
}
