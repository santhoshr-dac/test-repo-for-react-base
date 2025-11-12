import apiClient from '@/shared/lib/apiClient'
import type { DemoAPIResponse, DemoBuildingsGeoJSON } from '../types/DemoBuilding'

export async function getDemoBuildingsFromPostcode(postcode: string): Promise<DemoBuildingsGeoJSON> {
  const response = await apiClient.get<DemoAPIResponse<DemoBuildingsGeoJSON>>(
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
