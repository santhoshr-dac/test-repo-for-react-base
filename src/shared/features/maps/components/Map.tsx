import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface MapProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  mapRef: React.MutableRefObject<mapboxgl.Map | null>
}

export const Map = forwardRef<HTMLDivElement, MapProps>(
  ({ className, mapRef, children, ...props }, ref) => {
    return (
      <>
        <div
          ref={ref}
          className={cn('w-full h-full rounded-lg shadow-lg', className)}
          {...props}
        />
        {children}
      </>
    )
  }
)

Map.displayName = 'Map'

