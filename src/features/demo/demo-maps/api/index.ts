import { useQuery } from '@tanstack/react-query'
import { getDemoBuildingsFromPostcode } from './demoBuildingsApi'

export function useDemoBuildingsFromPostcode(postcode: string, enabled = false) {
  return useQuery({
    queryKey: ['demo-buildings', postcode],
    queryFn: () => getDemoBuildingsFromPostcode(postcode),
    enabled: enabled && postcode.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
