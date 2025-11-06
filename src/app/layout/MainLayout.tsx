import { Outlet } from 'react-router-dom'
import { PerseNavbar, PerseSidebar } from '@/shared/components'
import { SidebarProvider, SidebarInset } from '@/components/ui'
import { useAuth } from '@/app/providers'

// Main layout wrapper with navbar
export function MainLayout() {
  const { isAuthenticated } = useAuth()

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-gray-50 flex w-full">
        {isAuthenticated && <PerseSidebar />}
        <SidebarInset className="flex-1">
          <PerseNavbar />
          <main className="pt-0">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
