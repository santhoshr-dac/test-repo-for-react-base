import { useQuery } from '@tanstack/react-query'
import apiClient from '@/shared/lib/apiClient'
import type { APIResponse, BuildingsGeoJSON } from '@/shared/features/maps/types/Building'

export async function getBuildingsFromPostcode(postcode: string): Promise<BuildingsGeoJSON> {
  const response = await apiClient.get<APIResponse<BuildingsGeoJSON>>(
    '/gis/v1/buildings-from-postcode',
    {
      params: { postcode },
    }
  )

  if (!response.data.status) {
    throw new Error(response.data.message || 'Failed to fetch buildings data')
  }

  return response.data.data
}

export function useBuildingsFromPostcode(postcode: string, enabled = false) {
  return useQuery({
    queryKey: ['buildings', postcode],
    queryFn: () => getBuildingsFromPostcode(postcode),
    enabled: enabled && postcode.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
