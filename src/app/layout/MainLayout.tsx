import { Outlet } from 'react-router-dom'

// Main layout wrapper with navbar
export function MainLayout() {

  return (
    <div className="min-h-screen bg-gray-50">
      <main>
        <Outlet />
      </main>
    </div>
  )
}
