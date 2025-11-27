import { createContext, useContext, useState } from 'react'

interface MapProviderProps {
  map: React.MutableRefObject<mapboxgl.Map | null>
  children: React.ReactNode
}

interface MapContextValue {
  map: React.MutableRefObject<mapboxgl.Map | null>
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toasts: MapToast[]
  addToast: (message: string, type?: MapToast['type'], duration?: number) => void
  removeToast: (id: string) => void
}

const MapContext = createContext<MapContextValue | null>(null)

export function MapProvider({ map, children }: MapProviderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [toasts, setToasts] = useState<MapToast[]>([])

  const addToast = (message: string, type: MapToast['type'] = 'info', duration = 3000) => {
    const id = Math.random().toString(36).substring(7)
    const newToast = { id, message, type }
    setToasts((prev) => [...prev, newToast])

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }
  }

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <MapContext.Provider value={{ map, sidebarOpen, setSidebarOpen, toasts, addToast, removeToast }}>
      {children}
    </MapContext.Provider>
  )
}

export function useMapContext() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMapContext must be used within a MapProvider')
  }
  return context
}

export function useMapSidebar() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMapSidebar must be used within a MapProvider')
  }
  return {
    open: context.sidebarOpen,
    setOpen: context.setSidebarOpen
  }
}

export interface MapToast {
  id: string
  message: string
  type: 'error' | 'info' | 'success' | 'warning'
}

export function useMapToast() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMapToast must be used within a MapProvider')
  }
  return {
    addToast: context.addToast,
    removeToast: context.removeToast
  }
}
