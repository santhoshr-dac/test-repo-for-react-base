import { useEffect, useMemo, useCallback, useState } from 'react'
import type { BuildingFeature } from '../types/Building'
import type { Panel, ManualGridConfig } from '../types/PanelDropper'
import { 
  generateGridCells, 
  calculatePanelCorners, 
  generateManualGrid,
  isPanelValidPlacement,
  checkPanelCollision
} from '../utils/solarPanelDropper'
import { PanelLayoutConfig, PanelLayoutMode } from '../constants/panelLayout'

interface UseSolarPanelsProps {
  map: React.MutableRefObject<mapboxgl.Map | null>
  selectedBuilding: BuildingFeature | null
  onError?: (message: string) => void
}


export function useManualDropHoverPreview(map: React.MutableRefObject<mapboxgl.Map | null>) {
  const renderPreview = useCallback((panels: Panel[]) => {
    if (!map.current) return
    // Check if style is loaded before adding layers

    // No need to wait for hover preview
    if (!map.current.isStyleLoaded()) return

    const sourceId = 'manual-preview-source'
    const fillLayerId = 'manual-preview-layer'
    const borderLayerId = 'manual-preview-border'

    const features = panels.map((p, i) => ({
      type: 'Feature' as const,
      properties: { id: `preview-${i}` },
      geometry: {
        type: 'Polygon' as const,
        coordinates: [calculatePanelCorners(p as Panel)]
      }
    }))

    const geoJsonData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: features
    }

    if (map.current.getSource(sourceId)) {
      const source = map.current.getSource(sourceId) as mapboxgl.GeoJSONSource
      source.setData(geoJsonData)
    } else {
      map.current.addSource(sourceId, {
        type: 'geojson',
        data: geoJsonData
      })

      map.current.addLayer({
        id: fillLayerId,
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': '#4A90E2',
          'fill-opacity': 0.5
        }
      })

      map.current.addLayer({
        id: borderLayerId,
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': '#ffffff',
          'line-width': 1,
          'line-dasharray': [2, 2]
        }
      })
    }
  }, [map])

  const clearPreview = useCallback(() => {
    const mapInstance = map.current
    if (!mapInstance) return

    const previewSourceId = 'manual-preview-source'
    const previewFillId = 'manual-preview-layer'
    const previewBorderId = 'manual-preview-border'
    
    if (mapInstance.getLayer(previewBorderId)) mapInstance.removeLayer(previewBorderId)
    if (mapInstance.getLayer(previewFillId)) mapInstance.removeLayer(previewFillId)
    if (mapInstance.getSource(previewSourceId)) mapInstance.removeSource(previewSourceId)
  }, [map])

  return { renderPreview, clearPreview }
}

export function useSolarPanels({ map, selectedBuilding, onError }: UseSolarPanelsProps) {
  const [mode, setMode] = useState<PanelLayoutMode>(PanelLayoutMode.Auto)
  const [manualConfig, setManualConfig] = useState<ManualGridConfig | null>(null)
  const [allPanels, setAllPanels] = useState<Panel[]>([])
  const [panelDropperActive, setPanelDropperActive] = useState(false)
  const { renderPreview, clearPreview } = useManualDropHoverPreview(map)

  const togglePanelDropper = useCallback(() => {
    setPanelDropperActive(prev => !prev)
  }, [])

  const exitPanelDropper = useCallback(() => {
    setPanelDropperActive(false)
    clearPreview()
  }, [clearPreview])
  
  // Generate and cache grid cells for the selected building
  const gridCells = useMemo(() => {
    if (!selectedBuilding) return []
    return generateGridCells(selectedBuilding.geometry)
  }, [selectedBuilding])


  const clearPanels = useCallback(() => {
    clearPreview()
    setAllPanels([])
    setMode(PanelLayoutMode.Auto)
    setManualConfig(null)
    setPanelDropperActive(false)
  }, [clearPreview])

  // renderPanels removed in favor of declarative MapSolarPanels component

  const applyPanelConfig = useCallback((config: PanelLayoutConfig) => {
    if (config.mode === PanelLayoutMode.Auto) {
      setMode(PanelLayoutMode.Auto)
      // Slice grid cells based on panel count and render
      const panelsToRender = gridCells.slice(0, config.panelCount)
      setAllPanels(panelsToRender)
    } else {
      // Manual mode - enable manual placement mode
      setMode(PanelLayoutMode.Manual)
      setManualConfig({
        rows: config.rows || 1,
        columns: config.columns || 1,
        horizontalGap: config.horizontalGap || 0.1,
        verticalGap: config.verticalGap || 0.1,
        rotation: config.rotation || 0
      })
    }
  }, [gridCells])



  // Handle Manual Mode Interactions - only when panelDropperActive is true
  useEffect(() => {
    const mapInstance = map.current
    if (!mapInstance || mode !== PanelLayoutMode.Manual || !manualConfig || !selectedBuilding || !panelDropperActive) return

    const onMouseMove = (e: mapboxgl.MapMouseEvent) => {
      const { lng, lat } = e.lngLat
      const previewGrid = generateManualGrid({
        ...manualConfig,
        centerLat: lat,
        centerLng: lng
      })
      
      renderPreview(previewGrid)
      mapInstance.getCanvas().style.cursor = 'copy'
    }

    const onMouseLeave = () => {
      renderPreview([])
      mapInstance.getCanvas().style.cursor = ''
    }

    const onClick = (e: mapboxgl.MapMouseEvent) => {
      const { lng, lat } = e.lngLat
      const newPanels = generateManualGrid({
        ...manualConfig,
        centerLat: lat,
        centerLng: lng
      })
      
      // Validate placement
      let allValid = true
      for (const panel of newPanels) {
        const placement = isPanelValidPlacement(selectedBuilding.geometry, panel)
        if (!placement.valid) {
          onError?.(placement.error || 'Invalid panel placement')
          allValid = false
          break
        }
        
        if (checkPanelCollision(panel, allPanels)) {
           onError?.('Collision detected with existing panels')
           allValid = false
           break
        }
      }
      
      if (allValid) {
        setAllPanels(prev => [...prev, ...newPanels])
      }
    }
    
    mapInstance.on('mousemove', onMouseMove)
    mapInstance.on('mouseout', onMouseLeave)
    mapInstance.on('click', onClick)
    
    return () => {
      mapInstance.off('mousemove', onMouseMove)
      mapInstance.off('mouseout', onMouseLeave)
      mapInstance.off('click', onClick)
      mapInstance.getCanvas().style.cursor = ''
      clearPreview()
    }
  }, [mode, manualConfig, selectedBuilding, allPanels, map, renderPreview, panelDropperActive, clearPreview, onError])



  // Clear panels when building changes
  useEffect(() => {
    // Only clear if we are actually changing buildings (selectedBuilding changed)
    // This effect runs on mount/unmount of the hook or when selectedBuilding changes
    // We don't want to clear just because manualPanels changed (which isn't a dependency here anyway)
    return () => {
      // Check if we're unmounting or changing buildings
      // For now, just clear on unmount/change
      clearPanels()
    }
  }, [selectedBuilding, clearPanels])

  return {
    gridCells,
    maxPanels: gridCells.length,
    clearPanels,
    applyPanelConfig,
    mode,
    setMode,
    setManualConfig,
    allPanels,
    panelDropperActive,
    togglePanelDropper,
    exitPanelDropper
  }
}
