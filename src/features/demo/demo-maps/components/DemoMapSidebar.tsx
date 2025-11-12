import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
} from '@/components/ui/sidebar'
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { createContext, useContext, useState } from 'react'
import { cn } from '@/lib/utils'

// Create isolated context for demo map sidebar
type DemoMapSidebarContextProps = {
  open: boolean
  setOpen: (open: boolean) => void
}

const DemoMapSidebarContext = createContext<DemoMapSidebarContextProps | null>(null)

function useDemoMapSidebar() {
  const context = useContext(DemoMapSidebarContext)
  if (!context) {
    throw new Error('useDemoMapSidebar must be used within DemoMapSidebarProvider')
  }
  return context
}

export function DemoMapSidebarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true)

  return (
    <DemoMapSidebarContext.Provider value={{ open, setOpen }}>
      {children}
    </DemoMapSidebarContext.Provider>
  )
}

export function DemoMapSidebar({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = useDemoMapSidebar()

  return (
    <>
      <div
        className={cn(
          'absolute top-0 left-0 h-full bg-sidebar text-sidebar-foreground rounded-r-lg shadow-2xl transition-all duration-300 ease-in-out z-10',
          open ? 'w-80' : 'w-0 overflow-hidden'
        )}
      >
        {/* Sidebar Content */}
        <div className="flex h-[580px] w-full flex-col">
          <SidebarHeader>
            <div className="flex items-center justify-between px-2 py-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                <span className="text-lg font-semibold">Perse Maps</span>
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
            <SidebarGroupContent>
              {children}
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        </div>
      </div>

      {/* Reopen Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="absolute top-4 left-4 bg-primary text-primary-foreground rounded-r-lg shadow-lg p-2 hover:bg-primary/90 transition-colors z-10"
          aria-label="Open sidebar"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </>
  )
}
