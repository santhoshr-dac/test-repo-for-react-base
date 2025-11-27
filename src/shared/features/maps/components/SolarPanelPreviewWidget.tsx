import { useMemo } from 'react'
import type { Panel } from '../types/PanelDropper'
import { cn } from '@/lib/utils'

interface SolarPanelPreviewWidgetProps {
  panels: Panel[]
  rotation?: number
  className?: string
}

export function SolarPanelPreviewWidget({ panels, rotation = 0, className }: SolarPanelPreviewWidgetProps) {
  const { bounds, center } = useMemo(() => {
    if (panels.length === 0) return { bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0 }, center: { lat: 0, lng: 0 } }

    const lngs = panels.map(p => p.lng)
    const lats = panels.map(p => p.lat)
    const minLng = Math.min(...lngs)
    const maxLng = Math.max(...lngs)
    const minLat = Math.min(...lats)
    const maxLat = Math.max(...lats)

    const centerLat = (minLat + maxLat) / 2
    const centerLng = (minLng + maxLng) / 2

    // Convert to relative meters from center
    // 1 deg lat = 111320 meters
    // 1 deg lng = 111320 * cos(lat) meters
    const latScale = 111320
    const lngScale = 111320 * Math.cos(centerLat * Math.PI / 180)

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity

    panels.forEach(p => {
      const x = (p.lng - centerLng) * lngScale
      const y = (p.lat - centerLat) * latScale
      
      // Add panel dimensions to bounds
      const halfW = p.width / 2
      const halfH = p.height / 2
      
      minX = Math.min(minX, x - halfW)
      maxX = Math.max(maxX, x + halfW)
      minY = Math.min(minY, y - halfH)
      maxY = Math.max(maxY, y + halfH)
    })

    return {
      bounds: { minX, maxX, minY, maxY },
      center: { lat: centerLat, lng: centerLng }
    }
  }, [panels])

  const scale = useMemo(() => {
    if (panels.length === 0) return 1
    const width = bounds.maxX - bounds.minX
    const height = bounds.maxY - bounds.minY
    const maxDim = Math.max(width, height)
    // Fit into 100px (leaving 10px padding on each side in 120px container)
    return maxDim > 0 ? 100 / maxDim : 1
  }, [bounds, panels.length])

  if (panels.length === 0) return null

  const latScale = 111320
  const lngScale = 111320 * Math.cos(center.lat * Math.PI / 180)

  return (
    <div className={cn("bg-card border rounded-lg p-4 shadow-sm", className)}>
      <div className="text-xs font-medium text-muted-foreground text-center mb-2">
        Preview
      </div>
      <div className="relative w-full h-[120px] flex items-center justify-center bg-muted/30 rounded-md overflow-hidden border border-dashed">
        {panels.map((panel, index) => {
          // Calculate position in pixels relative to center
          const xMeters = (panel.lng - center.lng) * lngScale
          const yMeters = (panel.lat - center.lat) * latScale
          
          // Invert Y because screen Y is down, but lat Y is up
          const x = xMeters * scale
          const y = -yMeters * scale

          const w = panel.width * scale
          const h = panel.height * scale

          // Rotation
          const rotationRad = (-rotation * Math.PI) / 180
          
          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: `${w}px`,
                height: `${h}px`,
                transform: `translate(${x - w/2}px, ${y - h/2}px) rotate(${rotationRad}rad)`,
                transformOrigin: 'center center'
              }}
              className="bg-[#1a1a2e] border border-[#c0c0c0] opacity-80"
            />
          )
        })}
      </div>
      <div className="text-[10px] text-muted-foreground mt-2 text-center">
        {panels.length} panels • {rotation}°
      </div>
    </div>
  )
}
