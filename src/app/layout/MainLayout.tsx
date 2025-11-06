import { Outlet } from 'react-router-dom'
import { PerseNavbar, PerseSidebar } from '@/shared/components'
import { SidebarProvider, SidebarInset } from '@/components/ui'
import { useAuth } from '@/app/providers'

// Main layout wrapper with navbar
export function MainLayout() {
  const { user } = useAuth()

  return (
   <SidebarProvider>
      {user && <PerseSidebar />}
      <SidebarInset>
        <div className="flex min-h-screen w-full flex-col bg-gray-50">
          <header className="sticky top-0">
            <PerseNavbar />
          </header>
          <main className="flex-1 overflow-auto p-4">
            <Outlet />
          </main>
          <footer>
            {/* Footer goes here */}
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
