import perseApiClient from '@/shared/lib/perseApiClient'
import type { DemoAPIResponse, DemoBuildingsGeoJSON } from '../types/DemoBuilding'

export async function getDemoBuildingsFromPostcode(postcode: string): Promise<DemoBuildingsGeoJSON> {
  const response = await perseApiClient.get<DemoAPIResponse<DemoBuildingsGeoJSON>>(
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
