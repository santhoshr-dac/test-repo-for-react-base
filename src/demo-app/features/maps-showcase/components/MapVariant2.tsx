import 'mapbox-gl/dist/mapbox-gl.css'
import { useState, useMemo } from 'react'
import { HomeIcon } from 'lucide-react'
import { useMapbox } from '@/shared/features/maps/hooks/useMapbox'
import { useSolarPanels } from '@/shared/features/maps/hooks/useSolarPanels'
import { useMapboxDraw } from '@/shared/features/maps/hooks/useMapboxDraw'
import { 
  Map, 
  MapSidebar, 
  MapBuildings, 
  SolarPanelDropper, 
  MapSolarPanels, 
  MapContainer, 
  SolarPanelPreviewWidget,
  BuildingActionSelector,
  DrawModeControls
} from '@/shared/features/maps/components'
import type { BuildingAction } from '@/shared/features/maps/components/BuildingActionSelector'
import { generateManualGrid } from '@/shared/features/maps/utils/solarPanelDropper'
import { PanelLayoutMode } from '@/shared/features/maps/constants/panelLayout'
import { PostcodeLookup } from '@/shared/components'
import { useBuildingsFromPostcode } from '@/shared/api'
import type { BuildingFeature } from '@/shared/features/maps/types/Building'
import { Combobox, ComboboxInput, ComboboxPopup, ComboboxPositioner, ComboboxList, ComboboxItem, ComboboxItemIndicator } from '@/components/ui/combobox'
import { MapboxStyle } from '@/shared/features/maps/constants/mapboxStyles'
import type { PanelLayoutConfig } from '@/shared/features/maps/constants/panelLayout'
import { MapProvider, useMapToast } from '@/shared/features/maps/providers/MapProvider'
import type { SidebarView } from '../types'

// Outer component that sets up MapProvider
export function MapVariant2() {
  const { mapContainer, map } = useMapbox({
    center: [-0.1276, 51.5074],
    zoom: 12,
    style: MapboxStyle.SatelliteStreets
  })

  return (
    <MapProvider map={map}>
      <MapVariant2Content mapContainer={mapContainer} map={map} />
    </MapProvider>
  )
}

// Inner component that can use both useSolarPanels and useMapToast
interface MapVariant2ContentProps {
  mapContainer: React.RefObject<HTMLDivElement>
  map: React.MutableRefObject<mapboxgl.Map | null>
}

function MapVariant2Content({ mapContainer, map }: MapVariant2ContentProps) {
  const { addToast } = useMapToast()
  
  const [searchPostcode, setSearchPostcode] = useState('')
  const [enableQuery, setEnableQuery] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState<string>('')
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingFeature | null>(null)
  const [sidebarView, setSidebarView] = useState<SidebarView>('action-selector')

  // Building to use for solar panels (either from API or user-drawn)
  const [activeBuilding, setActiveBuilding] = useState<BuildingFeature | null>(null)

  const { maxPanels, applyPanelConfig, allPanels, panelDropperActive, togglePanelDropper, clearPanels } = useSolarPanels({
    map, 
    selectedBuilding: activeBuilding,
    onError: (message) => addToast(message, 'error')
  })

  const handleDrawComplete = (feature: BuildingFeature) => {
    setActiveBuilding(feature)
    setSidebarView('solar-panels')
  }

  const { isDrawMode, enterDrawMode, exitDrawMode, confirmDraw } = useMapboxDraw({
    map,
    onDrawComplete: handleDrawComplete
  })

  const { data: buildingsData, isLoading, error } = useBuildingsFromPostcode(searchPostcode, enableQuery)

  const addresses = useMemo(() => {
    if (!buildingsData) return []
    const uniqueAddresses = new Set(
      buildingsData.features
        .map(f => f.properties.Address)
        .filter((addr): addr is string => !!addr && addr.trim().length > 0)
    )
    return Array.from(uniqueAddresses).sort()
  }, [buildingsData])

  const filteredBuilding = useMemo(() => {
    if (!buildingsData || !selectedAddress) return null

    const building = buildingsData.features.find(f => f.properties.Address === selectedAddress)
    return building ? {
      type: 'FeatureCollection' as const,
      features: [building]
    } : null
  }, [buildingsData, selectedAddress])

  // Use activeBuilding for map display if available, otherwise use filteredBuilding
  const displayBuilding = useMemo(() => {
    if (activeBuilding) {
      return {
        type: 'FeatureCollection' as const,
        features: [activeBuilding]
      }
    }
    return filteredBuilding
  }, [activeBuilding, filteredBuilding])

  const handlePostcodeSearch = (postcode: string) => {
    setSearchPostcode(postcode)
    setEnableQuery(true)
    setSelectedAddress('')
    setSelectedBuilding(null)
    setActiveBuilding(null)
    setSidebarView('action-selector')
    clearPanels()
  }

  const handleClear = () => {
    setSearchPostcode('')
    setEnableQuery(false)
    setSelectedAddress('')
    setSelectedBuilding(null)
    setActiveBuilding(null)
    setSidebarView('action-selector')
    clearPanels()
  }

  const handleAddressChange = (address: string | null) => {
    if (!address) {
      setSelectedAddress('')
      setSelectedBuilding(null)
      setActiveBuilding(null)
      setSidebarView('action-selector')
      return
    }

    setSelectedAddress(address)

    if (buildingsData) {
      const building = buildingsData.features.find(f => f.properties.Address === address)

      if (building) {
        setSelectedBuilding(building)
        setActiveBuilding(null) // Reset active building, user needs to choose action
        setSidebarView('action-selector')
        clearPanels()

        if (map.current) {
          const coords = building.geometry.coordinates[0]
          const lngs = coords.map(c => c[0])
          const lats = coords.map(c => c[1])
          const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2
          const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2

          map.current.flyTo({
            center: [centerLng, centerLat],
            zoom: 18,
            duration: 1000
          })
        }
      } else {
        setSelectedBuilding(null)
        setActiveBuilding(null)
        setSidebarView('action-selector')
      }
    }
  }

  const handleActionSelect = (action: BuildingAction) => {
    if (action === 'solar-panels') {
      // Use the selected building from API
      setActiveBuilding(selectedBuilding)
      setSidebarView('solar-panels')
    } else if (action === 'redraw-boundary') {
      setSidebarView('draw-mode')
      enterDrawMode()
    }
  }

  const handleDrawCancel = () => {
    exitDrawMode()
    setSidebarView('action-selector')
  }

  const handleDrawConfirm = () => {
    confirmDraw()
    // onDrawComplete callback will handle setting activeBuilding and view
  }

  const handleSolarPanelClose = () => {
    setActiveBuilding(null)
    setSidebarView('action-selector')
    clearPanels()
  }

  const handlePanelLayoutApply = (config: PanelLayoutConfig) => {
    console.log('Panel layout configuration:', config)
    applyPanelConfig(config)
  }

  return (
    <MapContainer>
      <MapSidebar>
        <div className="space-y-3">
          <PostcodeLookup
              onSearch={handlePostcodeSearch}
              onClear={handleClear}
              value={searchPostcode}
              isLoading={isLoading}
            >
              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3 pt-3 border-t">
                  <div className="size-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  Loading addresses...
                </div>
              )}

              {error && (
                <p className="text-xs text-destructive mt-3 pt-3 border-t">
                  Error loading addresses. Please try again.
                </p>
              )}

              {addresses.length > 0 && (
                <div className="mt-3 pt-3 border-t">
                  <div className="flex items-center gap-2 mb-2">
                    <HomeIcon className="size-4 text-emerald-500" />
                    <span className="font-medium text-sm">Select Address</span>
                  </div>
                  
                  <Combobox
                    items={addresses}
                    value={selectedAddress || null}
                    onValueChange={(value) => handleAddressChange(value)}
                    disabled={isDrawMode}
                  >
                    <ComboboxInput
                      id="address-select-v2"
                      placeholder="Search or choose an address..."
                      className="w-full h-9"
                    />
                    <ComboboxPositioner style={{ zIndex: 9999 }}>
                      <ComboboxPopup className="max-h-[300px] mt-1">
                        <ComboboxList>
                          {addresses.map((address) => (
                            <ComboboxItem
                              key={address}
                              value={address}
                              className="flex items-center relative pl-8"
                            >
                              <ComboboxItemIndicator className="absolute left-2 flex items-center justify-center" />
                              {address}
                            </ComboboxItem>
                          ))}
                        </ComboboxList>
                      </ComboboxPopup>
                    </ComboboxPositioner>
                  </Combobox>
                </div>
              )}
            </PostcodeLookup>

            {/* Action Selector - shown when building is selected but no action taken */}
            {selectedBuilding && sidebarView === 'action-selector' && (
              <BuildingActionSelector onSelect={handleActionSelect} />
            )}

            {/* Draw Mode Controls */}
            {sidebarView === 'draw-mode' && (
              <DrawModeControls
                onConfirm={handleDrawConfirm}
                onCancel={handleDrawCancel}
              />
            )}

            {/* Solar Panel Dropper */}
            {sidebarView === 'solar-panels' && activeBuilding && (
              <SolarPanelDropper
                maxPanels={maxPanels}
                onClose={handleSolarPanelClose}
                onApply={handlePanelLayoutApply}
                panelDropperActive={panelDropperActive}
                onTogglePanelDropper={togglePanelDropper}
                renderPreview={(state) => {
                  if (state.mode !== PanelLayoutMode.Manual) return null
                  
                  const previewPanels = generateManualGrid({
                    rows: state.rows,
                    columns: state.columns,
                    horizontalGap: state.horizontalGap,
                    verticalGap: state.verticalGap,
                    rotation: state.rotation
                  })
                  
                  if (previewPanels.length === 0) return null
                  
                  return (
                    <SolarPanelPreviewWidget
                      panels={previewPanels}
                      rotation={state.rotation}
                      className="relative w-full max-w-[200px]"
                    />
                  )
                }}
              />
            )}
          </div>
      </MapSidebar>
      <Map ref={mapContainer} mapRef={map}>
        {!isDrawMode && (
          <MapBuildings
            data={displayBuilding}
          />
        )}
        <MapSolarPanels panels={allPanels} />
      </Map>
    </MapContainer>
  )
}
