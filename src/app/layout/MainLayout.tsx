import { Outlet } from 'react-router-dom'
import { PerseNavbar } from '@/shared/components'
import { SidebarProvider, SidebarInset } from '@/components/ui'
import { PerseSidebar } from '@/shared/components/PerseSidebar'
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
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
