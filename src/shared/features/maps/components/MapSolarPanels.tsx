import { useEffect } from 'react'
import type { Panel } from '../types/PanelDropper'
import { calculatePanelCorners, waitForStyleToBeLoaded } from '../utils/solarPanelDropper'
import { useMapContext } from '../providers/MapProvider'


interface MapSolarPanelsProps {
  panels: Panel[]
  sourceId?: string
  layerId?: string
  fillColor?: string
  fillOpacity?: number
  borderColor?: string
  borderWidth?: number
}

export function MapSolarPanels({
  panels,
  sourceId = 'solar-panels',
  layerId = 'solar-panels',
  fillColor = '#1a1a2e',
  fillOpacity = 0.8,
  borderColor = '#c0c0c0',
  borderWidth = 1,
}: MapSolarPanelsProps) {
  const { map } = useMapContext()
  
  useEffect(() => {
    const currentMap = map.current
    if (!currentMap) return

    const initAndUpdate = async () => {
      await waitForStyleToBeLoaded(currentMap)
      
      // If source doesn't exist, initialize layers
      if (!currentMap.getSource(sourceId)) {
        console.log('🎨 Initializing MapSolarPanels layers')

        // Initialize with empty data
        const emptyGeoJson: GeoJSON.FeatureCollection = {
          type: 'FeatureCollection',
          features: []
        }

        currentMap.addSource(sourceId, {
          type: 'geojson',
          data: emptyGeoJson,
        })

        currentMap.addLayer({
          id: `${layerId}-fill`,
          type: 'fill',
          source: sourceId,
          paint: {
            'fill-color': fillColor,
            'fill-opacity': fillOpacity,
          },
        })

        currentMap.addLayer({
          id: `${layerId}-border`,
          type: 'line',
          source: sourceId,
          paint: {
            'line-color': borderColor,
            'line-width': borderWidth,
          },
        })
      }

      // Update data with current panels
      const source = currentMap.getSource(sourceId) as mapboxgl.GeoJSONSource
      if (source) {
        console.log(`🔄 Updating ${panels.length} panels`)
        const panelFeatures = panels.map(panel => ({
          type: 'Feature' as const,
          properties: { id: panel.id },
          geometry: {
            type: 'Polygon' as const,
            coordinates: [calculatePanelCorners(panel)]
          }
        }))

        source.setData({
          type: 'FeatureCollection',
          features: panelFeatures
        })
      }
    }

    initAndUpdate()

    return () => {
      console.log('🧹 Cleanup MapSolarPanels')
      
      try {
        if (currentMap.getLayer(`${layerId}-border`)) currentMap.removeLayer(`${layerId}-border`)
        if (currentMap.getLayer(`${layerId}-fill`)) currentMap.removeLayer(`${layerId}-fill`)
        if (currentMap.getSource(sourceId)) currentMap.removeSource(sourceId)
      } catch (error) {
        console.warn('Error cleaning up MapSolarPanels:', error)
      }
    }
  }, [map, panels, sourceId, layerId, fillColor, fillOpacity, borderColor, borderWidth])

  return null
}
