import { Page, PageContent, PageHeader } from '@/components/ui'
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { ChevronLeft, ChevronRight, Layers, MapPin, Settings } from 'lucide-react'
import mapboxgl from 'mapbox-gl'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import 'mapbox-gl/dist/mapbox-gl.css'
import { cn } from '@/lib/utils'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

// Create isolated context for map sidebar
type MapSidebarContextProps = {
  open: boolean
  setOpen: (open: boolean) => void
}

const MapSidebarContext = createContext<MapSidebarContextProps | null>(null)

function useMapSidebar() {
  const context = useContext(MapSidebarContext)
  if (!context) {
    throw new Error('useMapSidebar must be used within MapSidebarProvider')
  }
  return context
}

function MapSidebarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true)

  return (
    <MapSidebarContext.Provider value={{ open, setOpen }}>
      {children}
    </MapSidebarContext.Provider>
  )
}

interface UseMapboxOptions {
  center: [number, number]
  zoom: number
  style?: string
}

function useMapbox({ center, zoom, style = 'mapbox://styles/mapbox/streets-v12' }: UseMapboxOptions) {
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
  }, [center, zoom, style])

  return { mapContainer, map: map.current }
}

function MapSidebar() {
  const { open, setOpen } = useMapSidebar()

  return (
    <>
      <div
        className={cn(
          'absolute top-4 left-4 bg-sidebar text-sidebar-foreground rounded-lg shadow-2xl transition-all duration-300 ease-in-out z-10',
          open ? 'w-80' : 'w-0 overflow-hidden'
        )}
      >
        {/* Sidebar Content */}
        <div className="flex h-[580px] w-full flex-col">
          <SidebarHeader>
            <div className="flex items-center justify-between px-2 py-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                <span className="text-lg font-semibold">Map Controls</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 hover:bg-sidebar-accent rounded-md transition-colors"
                aria-label="Close sidebar"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Location</SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="px-2 py-2 text-sm">
                <p className="font-medium">London, UK</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Lat: 51.5074, Lng: -0.1276
                </p>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator />

          <SidebarGroup>
            <SidebarGroupLabel>
              <Layers className="h-4 w-4 mr-2" />
              Map Settings
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <div className="px-2 py-2 text-sm">
                    <p className="font-medium mb-1">Map Style</p>
                    <p className="text-xs text-muted-foreground">Streets</p>
                  </div>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <div className="px-2 py-2 text-sm">
                    <p className="font-medium mb-1">Zoom Level</p>
                    <p className="text-xs text-muted-foreground">12</p>
                  </div>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator />

          <SidebarGroup>
            <SidebarGroupLabel>
              <Settings className="h-4 w-4 mr-2" />
              Instructions
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="px-2 py-2">
                <ul className="text-xs text-muted-foreground space-y-1.5">
                  <li>• Click and drag to pan</li>
                  <li>• Scroll to zoom</li>
                  <li>• Right-click and drag to rotate</li>
                  <li>• Click marker for details</li>
                </ul>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        </div>
      </div>

      {/* Reopen Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-2 hover:bg-gray-50 transition-colors z-10"
          aria-label="Open sidebar"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </>
  )
}

function MapboxMap() {
  const { mapContainer, map } = useMapbox({
    center: [-0.1276, 51.5074], // London coordinates
    zoom: 12
  })

  useEffect(() => {
    if (!map) return

    // Add a marker
    const marker = new mapboxgl.Marker()
      .setLngLat([-0.1276, 51.5074])
      .setPopup(new mapboxgl.Popup().setHTML('<h3>London</h3>'))
      .addTo(map)

    return () => {
      marker.remove()
    }
  }, [map])

  return (
    <MapSidebarProvider>
      <div className="relative h-[600px]">
        {/* Map */}
        <div 
          ref={mapContainer} 
          className="w-full h-full rounded-lg shadow-lg"
        />
        
        {/* Map Sidebar */}
        <MapSidebar />
      </div>
    </MapSidebarProvider>
  )
}

function MapPage() {
  return (
    <>
      <Page>
        <PageHeader title="Maps" description="Explore our map features" />
        <PageContent>
          <MapboxMap />
        </PageContent>
      </Page>
    </>
  )
}
export default MapPage
