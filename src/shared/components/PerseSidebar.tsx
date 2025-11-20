import { Home, Library, Map, Settings, Wand2 } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'

// Demo menu items - only shown when VITE_DEMO_MODE is true
const demoItems = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: Home,
  },
  {
    title: 'Table',
    url: '/manage',
    icon: Settings,
  },
  {
    title: 'Wizard',
    url: '/wizard',
    icon: Wand2,
  },
  {
    title: 'Maps',
    url: '/maps',
    icon: Map,
  },
  {
    title: 'Perselib',
    url: '/perselib',
    icon: Library,
  }
]

const appItems = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: Home,
  },
]

export function PerseSidebar() {
  // Only show menu items in demo mode
  const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'
  const items = isDemoMode ? demoItems : appItems
  return (
    <>
      <Sidebar variant='sidebar' collapsible='icon'>
        <SidebarHeader>
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2">
              {/* <Landmark className="h-5 w-5" /> */}
              <span className="text-lg font-semibold group-data-[collapsible=icon]:hidden">Perse</span>
            </div>
            <SidebarTrigger className="group-data-[collapsible=icon]:rotate-180" />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Pages</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <NavLink to={item.url}>
                      {({ isActive }) => (
                        <SidebarMenuButton
                          isActive={isActive}
                        >
                          <item.icon />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                      )}
                    </NavLink>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </>
  )
}
