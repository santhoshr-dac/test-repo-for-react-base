import { Page, PageContent, PageHeader } from '@/components/ui'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useEffect, useState } from 'react'
import { useMapbox } from '@/shared/features/maps/hooks/useMapbox'
import { MapSidebar, MapSidebarProvider } from '@/shared/features/maps/components/MapSidebar'
import { PostcodeLookup } from '@/shared/features/maps/components/PostcodeLookup'
import { useBuildingsFromPostcode } from '@/shared/features/maps/api'
import type { BuildingFeature } from '@/shared/features/maps/types/Building'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

function DemoMapboxMap() {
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

  useEffect(() => {
    if (!map.current || !buildingsData) return

    // Wait for map to be fully loaded
    const addBuildings = () => {
      if (!map.current) return

      const currentMap = map.current

      // Remove existing buildings layer and source if they exist
      if (currentMap.getLayer('demo-buildings')) {
        currentMap.removeLayer('demo-buildings')
      }
      if (currentMap.getLayer('demo-buildings-outline')) {
        currentMap.removeLayer('demo-buildings-outline')
      }
      if (currentMap.getSource('demo-buildings')) {
        currentMap.removeSource('demo-buildings')
      }

      // Add buildings data as GeoJSON source
      currentMap.addSource('demo-buildings', {
        type: 'geojson',
        data: buildingsData
      })

      // Add fill layer for buildings
      currentMap.addLayer({
        id: 'demo-buildings',
        type: 'fill',
        source: 'demo-buildings',
        paint: {
          'fill-color': '#006973',
          'fill-opacity': 0.6
        }
      })

      // Add outline layer for buildings
      currentMap.addLayer({
        id: 'demo-buildings-outline',
        type: 'line',
        source: 'demo-buildings',
        paint: {
          'line-color': '#004d54',
          'line-width': 2
        }
      })

      // Fit map to buildings bounds
      if (buildingsData.features.length > 0) {
        const bounds = new mapboxgl.LngLatBounds()
        buildingsData.features.forEach((feature: BuildingFeature) => {
          feature.geometry.coordinates[0].forEach((coord: number[]) => {
            bounds.extend(coord as [number, number])
          })
        })
        currentMap.fitBounds(bounds, { padding: 50 })
      }

      // Add click handler for building details
      currentMap.on('click', 'demo-buildings', (e) => {
        if (!e.features || e.features.length === 0) return
        
        const feature = e.features[0]
        setSelectedBuilding(feature as unknown as BuildingFeature)
      })

      // Change cursor on hover
      currentMap.on('mouseenter', 'demo-buildings', () => {
        currentMap.getCanvas().style.cursor = 'pointer'
      })

      currentMap.on('mouseleave', 'demo-buildings', () => {
        currentMap.getCanvas().style.cursor = ''
      })
    }

    // Check if map is already loaded
    if (map.current.isStyleLoaded()) {
      addBuildings()
    } else {
      // Wait for style to load
      map.current.once('load', addBuildings)
    }

  }, [map, buildingsData])

  return (
    <MapSidebarProvider>
      <div className="relative h-[600px]">
        {/* Map */}
        <div 
          ref={mapContainer} 
          className="w-full h-full rounded-lg shadow-lg"
        />
        
        {/* Map Sidebar */}
        <MapSidebar>
          <div className="space-y-4">
            <PostcodeLookup onSearch={handlePostcodeSearch} isLoading={isLoading} />
            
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
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">Building Details</h4>
                  <button
                    onClick={() => setSelectedBuilding(null)}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="font-medium text-xs text-muted-foreground">Address</p>
                    <p className="mt-0.5">{selectedBuilding.properties.Address || 'Unknown'}</p>
                  </div>
                  
                  <div>
                    <p className="font-medium text-xs text-muted-foreground">Postcode</p>
                    <p className="mt-0.5">{selectedBuilding.properties.Postcode || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <p className="font-medium text-xs text-muted-foreground">UPRN</p>
                    <p className="mt-0.5">{selectedBuilding.properties.UPRN || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <p className="font-medium text-xs text-muted-foreground">Height</p>
                    <p className="mt-0.5">{selectedBuilding.properties.Height || 'N/A'}m</p>
                  </div>
                  
                  <div>
                    <p className="font-medium text-xs text-muted-foreground">Rating</p>
                    <p className="mt-0.5">{selectedBuilding.properties.Rating || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <p className="font-medium text-xs text-muted-foreground">Source</p>
                    <p className="mt-0.5">{selectedBuilding.properties.Source || 'N/A'}</p>
                  </div>
                </div>
              </div>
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
          <DemoMapboxMap />
        </PageContent>
      </Page>
    </>
  )
}
export default MapsShowcasePage
