import { forwardRef } from 'react'
import { cn } from '@/lib/utils'
import type mapboxgl from 'mapbox-gl'
import { MapContext } from './MapContext'

interface MapProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  mapRef: React.MutableRefObject<mapboxgl.Map | null>
}

export const Map = forwardRef<HTMLDivElement, MapProps>(
  ({ className, mapRef, children, ...props }, ref) => {
    return (
      <MapContext.Provider value={{ map: mapRef }}>
        <div
          ref={ref}
          className={cn('w-full h-full rounded-lg shadow-lg', className)}
          {...props}
        />
        {children}
      </MapContext.Provider>
    )
  }
)

Map.displayName = 'Map'
