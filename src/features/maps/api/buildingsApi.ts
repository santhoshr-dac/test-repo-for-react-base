import perseApiClient from '@/shared/lib/perseApiClient'
import type { APIResponse, BuildingsGeoJSON } from '../types/Building'

export async function getBuildingsFromPostcode(postcode: string): Promise<BuildingsGeoJSON> {
  const response = await perseApiClient.get<APIResponse<BuildingsGeoJSON>>(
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
