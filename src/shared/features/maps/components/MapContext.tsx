import { createContext, useContext } from 'react'

interface MapContextValue {
  map: React.MutableRefObject<mapboxgl.Map | null>
}

export const MapContext = createContext<MapContextValue | null>(null)

export function useMapContext() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMapContext must be used within a Map component')
  }
  return context
}
