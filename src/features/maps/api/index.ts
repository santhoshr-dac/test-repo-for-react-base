import { useQuery } from '@tanstack/react-query'
import { getBuildingsFromPostcode } from './buildingsApi'

export function useBuildingsFromPostcode(postcode: string, enabled = false) {
  return useQuery({
    queryKey: ['buildings', postcode],
    queryFn: () => getBuildingsFromPostcode(postcode),
    enabled: enabled && postcode.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
