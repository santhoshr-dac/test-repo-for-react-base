import { Page, PageContent, PageHeader } from '@/components/ui'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useEffect, useState } from 'react'
import { useMapbox } from '../hooks/useMapbox'
import { MapSidebar, MapSidebarProvider } from '../components/MapSidebar'
import { PostcodeLookup } from '../components/PostcodeLookup'
import { useBuildingsFromPostcode } from '../api'
import type { BuildingFeature } from '../types/Building'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

function MapboxMap() {
  const [searchPostcode, setSearchPostcode] = useState('')
  const [enableQuery, setEnableQuery] = useState(false)
  
  const { mapContainer, map } = useMapbox({
    center: [-0.1276, 51.5074], // London coordinates
    zoom: 12
  })

  const { data: buildingsData, isLoading, error } = useBuildingsFromPostcode(searchPostcode, enableQuery)

  const handlePostcodeSearch = (postcode: string) => {
    setSearchPostcode(postcode)
    setEnableQuery(true)
  }

  useEffect(() => {
    if (!map.current || !buildingsData) return

    // Wait for map to be fully loaded
    const addBuildings = () => {
      if (!map.current) return

      const currentMap = map.current

      // Remove existing buildings layer and source if they exist
      if (currentMap.getLayer('buildings')) {
        currentMap.removeLayer('buildings')
      }
      if (currentMap.getLayer('buildings-outline')) {
        currentMap.removeLayer('buildings-outline')
      }
      if (currentMap.getSource('buildings')) {
        currentMap.removeSource('buildings')
      }

      // Add buildings data as GeoJSON source
      currentMap.addSource('buildings', {
        type: 'geojson',
        data: buildingsData
      })

      // Add fill layer for buildings
      currentMap.addLayer({
        id: 'buildings',
        type: 'fill',
        source: 'buildings',
        paint: {
          'fill-color': '#006973',
          'fill-opacity': 0.6
        }
      })

      // Add outline layer for buildings
      currentMap.addLayer({
        id: 'buildings-outline',
        type: 'line',
        source: 'buildings',
        paint: {
          'line-color': '#004d54',
          'line-width': 2
        }
      })

      // Fit map to buildings bounds
      if (buildingsData.features.length > 0) {
        const bounds = new mapboxgl.LngLatBounds()
        buildingsData.features.forEach((feature: BuildingFeature) => {
          feature.geometry.coordinates[0].forEach((coord) => {
            bounds.extend(coord as [number, number])
          })
        })
        currentMap.fitBounds(bounds, { padding: 50 })
      }

      // Add click handler for building details
      currentMap.on('click', 'buildings', (e) => {
        if (!e.features || e.features.length === 0) return
        
        const feature = e.features[0]
        const props = feature.properties
        
        new mapboxgl.Popup()
          .setLngLat(e.lngLat)
          .setHTML(`
            <div class="p-2">
              <h3 class="font-bold mb-2">${props?.Address || 'Unknown Address'}</h3>
              <p class="text-sm"><strong>Postcode:</strong> ${props?.Postcode || 'N/A'}</p>
              <p class="text-sm"><strong>UPRN:</strong> ${props?.UPRN || 'N/A'}</p>
              <p class="text-sm"><strong>Height:</strong> ${props?.Height || 'N/A'}m</p>
              <p class="text-sm"><strong>Rating:</strong> ${props?.Rating || 'N/A'}</p>
            </div>
          `)
          .addTo(currentMap)
      })

      // Change cursor on hover
      currentMap.on('mouseenter', 'buildings', () => {
        currentMap.getCanvas().style.cursor = 'pointer'
      })

      currentMap.on('mouseleave', 'buildings', () => {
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
            
            {buildingsData && (
              <div>
                <h4 className="text-sm font-medium mb-2">Results</h4>
                <p className="text-xs text-muted-foreground">
                  Found {buildingsData.features.length} building(s)
                </p>
              </div>
            )}
          </div>
        </MapSidebar>
      </div>
    </MapSidebarProvider>
  )
}

function MapPage() {
  return (
    <>
      <Page>
        <PageHeader title="Maps" description="Explore our map features" />
        <PageContent>
          <MapboxMap />
        </PageContent>
      </Page>
    </>
  )
}
export default MapPage
