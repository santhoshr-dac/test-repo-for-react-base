import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useEffect, useRef } from 'react'
import { MapboxStyle, DEFAULT_MAPBOX_STYLE } from '../constants/mapboxStyles'

// Initialize Mapbox access token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

interface UseMapboxOptions {
  center: [number, number]
  zoom: number
  style?: MapboxStyle
}

export function useMapbox({ center, zoom, style = DEFAULT_MAPBOX_STYLE }: UseMapboxOptions) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)

  useEffect(() => {
    if (map.current) return // Initialize map only once
    
    if (!mapContainer.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style,
      center,
      zoom
    })

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')

    return () => {
      map.current?.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Initialize only once

  return { mapContainer, map }
}
