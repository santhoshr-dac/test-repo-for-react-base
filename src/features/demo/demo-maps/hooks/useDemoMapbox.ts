import mapboxgl from 'mapbox-gl'
import { useEffect, useRef } from 'react'

interface UseDemoMapboxOptions {
  center: [number, number]
  zoom: number
  style?: string
}

export function useDemoMapbox({ center, zoom, style = 'mapbox://styles/mapbox/streets-v12' }: UseDemoMapboxOptions) {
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
  }, []) // Empty dependency array - only initialize once

  return { mapContainer, map }
}
