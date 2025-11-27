import { useEffect, useCallback, useState, useRef } from 'react'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css'
import type { BuildingFeature } from '../types/Building'

interface UseMapboxDrawProps {
  map: React.MutableRefObject<mapboxgl.Map | null>
  onDrawComplete: (feature: BuildingFeature) => void
}

export function useMapboxDraw({ map, onDrawComplete }: UseMapboxDrawProps) {
  const [isDrawMode, setIsDrawMode] = useState(false)
  const drawRef = useRef<MapboxDraw | null>(null)

  const enterDrawMode = useCallback(() => {
    const mapInstance = map.current
    if (!mapInstance) return

    // Create draw control if it doesn't exist
    if (!drawRef.current) {
      drawRef.current = new MapboxDraw({
        displayControlsDefault: false,
        controls: {
          polygon: true,
          trash: true
        },
        defaultMode: 'draw_polygon',
        styles: [
          // Polygon fill
          {
            id: 'gl-draw-polygon-fill',
            type: 'fill',
            filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
            paint: {
              'fill-color': '#3bb2d0',
              'fill-outline-color': '#3bb2d0',
              'fill-opacity': 0.3
            }
          },
          // Polygon outline stroke
          {
            id: 'gl-draw-polygon-stroke-active',
            type: 'line',
            filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
            layout: {
              'line-cap': 'round',
              'line-join': 'round'
            },
            paint: {
              'line-color': '#3bb2d0',
              'line-dasharray': [0.2, 2],
              'line-width': 2
            }
          },
          // Vertex point halos
          {
            id: 'gl-draw-polygon-and-line-vertex-halo-active',
            type: 'circle',
            filter: ['all', ['==', 'meta', 'vertex'], ['==', '$type', 'Point'], ['!=', 'mode', 'static']],
            paint: {
              'circle-radius': 7,
              'circle-color': '#FFF'
            }
          },
          // Vertex points
          {
            id: 'gl-draw-polygon-and-line-vertex-active',
            type: 'circle',
            filter: ['all', ['==', 'meta', 'vertex'], ['==', '$type', 'Point'], ['!=', 'mode', 'static']],
            paint: {
              'circle-radius': 5,
              'circle-color': '#3bb2d0'
            }
          }
        ]
      })
    }

    // Add the draw control to the map
    if (!mapInstance.hasControl(drawRef.current)) {
      mapInstance.addControl(drawRef.current, 'top-left')
    }

    // Start drawing polygon mode
    drawRef.current.changeMode('draw_polygon')
    setIsDrawMode(true)
  }, [map])

  const exitDrawMode = useCallback(() => {
    const mapInstance = map.current
    if (!mapInstance || !drawRef.current) return

    // Remove all drawn features
    drawRef.current.deleteAll()

    // Remove the draw control
    if (mapInstance.hasControl(drawRef.current)) {
      mapInstance.removeControl(drawRef.current)
    }

    setIsDrawMode(false)
  }, [map])

  const confirmDraw = useCallback(() => {
    if (!drawRef.current) return null

    const data = drawRef.current.getAll()
    
    if (data.features.length === 0) {
      return null
    }

    const drawnFeature = data.features[0]
    
    if (drawnFeature.geometry.type !== 'Polygon') {
      return null
    }

    // Convert to BuildingFeature format
    const buildingFeature: BuildingFeature = {
      type: 'Feature',
      properties: {
        Address: 'Custom Drawn Area',
        UPRN: `custom-${Date.now()}`,
        Postcode: '',
        Source: 'user-drawn',
        Height: 0,
        Rating: ''
      },
      geometry: {
        type: 'Polygon',
        coordinates: drawnFeature.geometry.coordinates as [number, number][][]
      }
    }

    onDrawComplete(buildingFeature)
    exitDrawMode()
    
    return buildingFeature
  }, [onDrawComplete, exitDrawMode])

  // Set up event listeners for draw.create
  useEffect(() => {
    const mapInstance = map.current
    if (!mapInstance || !isDrawMode) return

    const handleDrawCreate = () => {
      // Polygon has been completed, user can now confirm
      // We don't auto-confirm, let user click confirm button
    }

    mapInstance.on('draw.create', handleDrawCreate)

    return () => {
      mapInstance.off('draw.create', handleDrawCreate)
    }
  }, [map, isDrawMode])

  // Cleanup on unmount
  useEffect(() => {
    const mapInstance = map.current
    const drawInstance = drawRef.current
    
    return () => {
      if (mapInstance && drawInstance && mapInstance.hasControl(drawInstance)) {
        mapInstance.removeControl(drawInstance)
      }
    }
  }, [map])

  return {
    isDrawMode,
    enterDrawMode,
    exitDrawMode,
    confirmDraw
  }
}
