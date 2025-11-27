import 'mapbox-gl/dist/mapbox-gl.css'
import { useState } from 'react'
import { useMapbox } from '@/shared/features/maps/hooks/useMapbox'
import { Map, MapSidebar, MapBuildings, MapContainer } from '@/shared/features/maps/components'
import { PostcodeLookup } from '@/shared/components'
import { useBuildingsFromPostcode } from '@/shared/api'
import type { BuildingFeature } from '@/shared/features/maps/types/Building'
import { BuildingDetails } from './BuildingDetails'
import { MapProvider } from '@/shared/features/maps/providers/MapProvider'

export function MapVariant1() {
  const [searchPostcode, setSearchPostcode] = useState('')
  const [enableQuery, setEnableQuery] = useState(false)
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingFeature | null>(null)

  const { mapContainer, map } = useMapbox({
    center: [-0.1276, 51.5074],
    zoom: 12
  })

  const { data: buildingsData, isLoading, error } = useBuildingsFromPostcode(searchPostcode, enableQuery)

  const handlePostcodeSearch = (postcode: string) => {
    setSearchPostcode(postcode)
    setEnableQuery(true)
    setSelectedBuilding(null)
  }

  const handleClear = () => {
    setSearchPostcode('')
    setEnableQuery(false)
    setSelectedBuilding(null)
  }

  return (
    <MapProvider map={map}>
      <MapContainer>
        <Map ref={mapContainer} mapRef={map}>
          <MapBuildings
            data={buildingsData}
            onBuildingClick={setSelectedBuilding}
            sourceId="demo-buildings-v1"
            layerId="demo-buildings-v1"
          />
        </Map>

        <MapSidebar>
          <div className="space-y-4">
            <PostcodeLookup
              onSearch={handlePostcodeSearch}
              onClear={handleClear}
              value={searchPostcode}
              isLoading={isLoading}
            />

            {isLoading && (
              <div className="px-3 text-sm text-muted-foreground">Loading buildings...</div>
            )}

            {error && (
              <div className="px-3 text-sm text-destructive">
                Error loading buildings. Please try again.
              </div>
            )}

            {buildingsData && buildingsData.features.length > 0 && (
              <div>
                <p className="px-3 text-xs text-muted-foreground">
                  {buildingsData.features.length} building{buildingsData.features.length !== 1 ? 's' : ''} found. Click on a building to view details.
                </p>
              </div>
            )}

            {selectedBuilding && (
              <BuildingDetails
                building={selectedBuilding}
                onClose={() => setSelectedBuilding(null)}
              />
            )}
          </div>
        </MapSidebar>
      </MapContainer>
    </MapProvider>
  )
}
