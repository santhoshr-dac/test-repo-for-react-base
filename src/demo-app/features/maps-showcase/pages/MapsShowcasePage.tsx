import { Page, PageContent, PageHeader } from '@/components/ui'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useState } from 'react'
import { useMapbox } from '@/shared/features/maps/hooks/useMapbox'
import { Map, MapSidebar, MapSidebarProvider, MapboxBuildings } from '@/shared/features/maps/components'
import { PostcodeLookup } from '@/shared/components'
import { useBuildingsFromPostcode } from '@/shared/api'
import type { BuildingFeature } from '@/shared/features/maps/types/Building'
import { BuildingDetails } from '../components/BuildingDetails'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

function DemoMap() {
  const [searchPostcode, setSearchPostcode] = useState('')
  const [enableQuery, setEnableQuery] = useState(false)
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingFeature | null>(null)
  
  const { mapContainer, map } = useMapbox({
    center: [-0.1276, 51.5074], // London coordinates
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
    <MapSidebarProvider>
      <div className="relative h-[600px]">
        {/* Map */}
        <Map ref={mapContainer} mapRef={map}>
          <MapboxBuildings 
            data={buildingsData} 
            onBuildingClick={setSelectedBuilding}
            sourceId="demo-buildings"
            layerId="demo-buildings"
          />
        </Map>
        
        {/* Map Sidebar */}
        <MapSidebar>
          <div className="space-y-4">
            <PostcodeLookup 
              onSearch={handlePostcodeSearch} 
              onClear={handleClear}
              value={searchPostcode}
              isLoading={isLoading} 
            />
            
            {isLoading && (
              <div className="text-sm text-muted-foreground">Loading buildings...</div>
            )}
            
            {error && (
              <div className="text-sm text-destructive">
                Error loading buildings. Please try again.
              </div>
            )}
            
            {buildingsData && !selectedBuilding && (
              <div>
                <h4 className="text-sm font-medium mb-2">Results</h4>
                <p className="text-xs text-muted-foreground">
                  Found {buildingsData.features.length} building(s)
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Click on a building to view details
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
      </div>
    </MapSidebarProvider>
  )
}

function MapsShowcasePage() {
  return (
    <>
      <Page>
        <PageHeader title="Maps" description="Explore our map features" />
        <PageContent>
          <DemoMap />
        </PageContent>
      </Page>
    </>
  )
}
export default MapsShowcasePage
