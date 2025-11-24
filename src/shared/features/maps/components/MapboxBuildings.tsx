import { useEffect } from 'react'
import mapboxgl from 'mapbox-gl'
import { useMapContext } from './MapContext'
import type { BuildingsGeoJSON, BuildingFeature } from '../types/Building'

interface MapboxBuildingsProps {
  data: BuildingsGeoJSON | null | undefined
  sourceId?: string
  layerId?: string
  fillColor?: string
  fillOpacity?: number
  lineColor?: string
  lineWidth?: number
  onBuildingClick?: (building: BuildingFeature) => void
  fitBounds?: boolean
  fitBoundsPadding?: number
}

export function MapboxBuildings({
  data,
  sourceId = 'buildings',
  layerId = 'buildings',
  fillColor = '#006973',
  fillOpacity = 0.6,
  lineColor = '#004d54',
  lineWidth = 2,
  onBuildingClick,
  fitBounds = true,
  fitBoundsPadding = 50,
}: MapboxBuildingsProps) {
  const { map } = useMapContext()

  useEffect(() => {
    if (!map.current || !data) return

    const currentMap = map.current

    const addBuildings = () => {
      if (!currentMap) return

      // Remove existing layers and source if they exist
      const fillLayerId = `${layerId}-fill`
      const outlineLayerId = `${layerId}-outline`

      if (currentMap.getLayer(fillLayerId)) {
        currentMap.removeLayer(fillLayerId)
      }
      if (currentMap.getLayer(outlineLayerId)) {
        currentMap.removeLayer(outlineLayerId)
      }
      if (currentMap.getSource(sourceId)) {
        currentMap.removeSource(sourceId)
      }

      // Add buildings data as GeoJSON source
      currentMap.addSource(sourceId, {
        type: 'geojson',
        data: data,
      })

      // Add fill layer for buildings
      currentMap.addLayer({
        id: fillLayerId,
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': fillColor,
          'fill-opacity': fillOpacity,
        },
      })

      // Add outline layer for buildings
      currentMap.addLayer({
        id: outlineLayerId,
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': lineColor,
          'line-width': lineWidth,
        },
      })

      // Fit map to buildings bounds
      if (fitBounds && data.features.length > 0) {
        const bounds = new mapboxgl.LngLatBounds()
        data.features.forEach((feature: BuildingFeature) => {
          feature.geometry.coordinates[0].forEach((coord: number[]) => {
            bounds.extend(coord as [number, number])
          })
        })
        currentMap.fitBounds(bounds, { padding: fitBoundsPadding })
      }

      // Add click handler for building details
      if (onBuildingClick) {
        const handleClick = (e: mapboxgl.MapLayerMouseEvent) => {
          if (!e.features || e.features.length === 0) return
          const feature = e.features[0]
          onBuildingClick(feature as unknown as BuildingFeature)
        }

        currentMap.on('click', fillLayerId, handleClick)

        // Change cursor on hover
        currentMap.on('mouseenter', fillLayerId, () => {
          currentMap.getCanvas().style.cursor = 'pointer'
        })

        currentMap.on('mouseleave', fillLayerId, () => {
          currentMap.getCanvas().style.cursor = ''
        })
      }
    }

    // Check if map is already loaded
    if (currentMap.isStyleLoaded()) {
      addBuildings()
    } else {
      currentMap.once('load', addBuildings)
    }

    // Cleanup on unmount or data change
    return () => {
      if (!currentMap || !currentMap.getStyle()) return

      const fillLayerId = `${layerId}-fill`
      const outlineLayerId = `${layerId}-outline`

      if (currentMap.getLayer(fillLayerId)) {
        currentMap.removeLayer(fillLayerId)
      }
      if (currentMap.getLayer(outlineLayerId)) {
        currentMap.removeLayer(outlineLayerId)
      }
      if (currentMap.getSource(sourceId)) {
        currentMap.removeSource(sourceId)
      }
    }
  }, [map, data, sourceId, layerId, fillColor, fillOpacity, lineColor, lineWidth, onBuildingClick, fitBounds, fitBoundsPadding])

  return null // This is a logical component, renders nothing
}
