# React Base App Template

A production-ready React application template with TypeScript, featuring a clean development environment and comprehensive demo examples.

## 🏗️ **Architecture Overview**

This template uses a **dual-app architecture** designed for clarity and maintainability:

```
src/
├── app/              # 🎯 Main Application (Your Development Target)
├── demo-app/         # 📚 Demo Application (Reference Examples)
└── shared/           # 🔧 Shared Infrastructure (Reusable Components)
```

### **🎯 Main Application (`src/app/`)**
- **Purpose:** Clean production application ready for feature development
- **State:** Minimal setup with authentication system
- **Your Target:** This is where you build new features

### **📚 Demo Application (`src/demo-app/`)**
- **Purpose:** Complete feature examples and implementation patterns
- **State:** Full-featured with dashboard, todos, maps, wizard, landing pages
- **Usage:** Reference ONLY - do not modify, learn from these patterns

### **🔧 Shared Infrastructure (`src/shared/`)**
- **Purpose:** Reusable components, features, utilities
- **Contents:** Auth system, UI components, API clients, hooks
- **Usage:** Use freely across both applications

## 🚀 **Tech Stack**

- **Framework:** React 18+ with TypeScript
- **Build Tool:** Vite for fast development and building
- **Routing:** React Router v6+ with lazy loading
- **Server State:** React Query (TanStack Query) for API management
- **UI State:** Zustand for lightweight state management
- **Forms:** React Hook Form with Zod validation
- **UI Library:** shadcn/ui (Tailwind CSS + Radix primitives)
- **Styling:** Tailwind CSS with CSS custom properties
- **HTTP Client:** Axios with dual API clients (main + demo)

## 📋 **Development Guidelines**

### **🎯 Primary Rules**
1. **Develop ONLY in `src/app/`** - This is your production application
2. **Reference `src/demo-app/`** for implementation patterns, but never modify it
3. **Use `src/shared/`** freely - components, features, utilities are designed for reuse

### **🏗️ Feature Development**

#### **1. Create New Feature Structure**
```bash
src/app/features/my-feature/
├── pages/           # Page components
├── components/      # Feature-specific components  
├── api/            # API functions + React Query hooks
├── hooks/          # Custom React hooks
├── types.ts        # TypeScript type definitions
├── schemas.ts      # Zod validation schemas
└── index.ts        # Feature exports
```

#### **2. API Development Pattern**
Create `src/app/features/my-feature/api/myFeatureApi.ts`:

```typescript
import { useQuery, useMutation } from '@tanstack/react-query'
import apiClient from '@/shared/lib/apiClient'

// API Functions (pure, testable)
export async function getItems(): Promise<Item[]> {
  const response = await apiClient.get<Item[]>('/items')
  return response.data
}

export async function createItem(data: CreateItemDto): Promise<Item> {
  const response = await apiClient.post<Item>('/items', data)
  return response.data
}

// React Query Hooks
export function useItems() {
  return useQuery({
    queryKey: ['items'],
    queryFn: getItems
  })
}

export function useCreateItem() {
  return useMutation({
    mutationFn: createItem
  })
}
```

#### **3. Add Routes**
Update `src/app/routes.tsx`:

```typescript
const MyFeaturePage = lazy(() => import('@/app/features/my-feature'))

// Add to routes array
{
  path: 'my-feature',
  element: (
    <ProtectedRoute>
      <MyFeaturePage />
    </ProtectedRoute>
  ),
}
```

## 🧱 **Infrastructure Usage**

### **🔐 Authentication**
```typescript
import { useAuth } from '@/shared/hooks'

function MyComponent() {
  const { isAuthenticated, user, login, logout } = useAuth()
  
  if (!isAuthenticated) {
    return <LoginPrompt />
  }
  
  return <AuthenticatedContent />
}
```

### **🌐 API Clients**
```typescript
// Main API client (production)
import apiClient from '@/shared/lib/apiClient'

// Demo API client (reference only)
import demoApiClient from '@/shared/lib/demoApiClient'
```

### **🎨 UI Components**

#### **Component Hierarchy (Use in This Order):**
1. **shadcn/ui components** from `@/components/ui`
2. **Shared components** from `@/shared/components`
3. **Create custom** only if needed

```typescript
// ✅ First choice - shadcn/ui
import { Button, Card, Input, Dialog } from '@/components/ui'

// ✅ Second choice - shared components
import { PerseNavbar, PersePagination, ConfirmDialog } from '@/shared/components'

// ✅ Last choice - custom component
import { MyCustomComponent } from './MyCustomComponent'
```

### **🎨 Styling Guidelines**
```typescript
// ✅ Use CSS variables and Tailwind classes
<div className="bg-primary text-primary-foreground p-4 rounded-lg">
  <h2 style={{ color: 'var(--color-accent)' }}>Title</h2>
</div>

// ❌ Avoid hard-coded colors
<div className="bg-blue-500 text-white p-4">
```

### **📝 Forms & Validation**
```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address')
})

function MyForm() {
  const form = useForm({
    resolver: zodResolver(schema)
  })
  
  return (
    <Form {...form}>
      {/* Form content */}
    </Form>
  )
}
```

## 📚 **Reference Examples**

Study these demo implementations for patterns (but don't modify them):

- **📊 Dashboard:** `src/demo-app/features/dashboard/` - Stats cards, charts with React Query
- **✅ CRUD Operations:** `src/demo-app/features/todos/` - Tables, filtering, pagination
- **📝 Multi-step Forms:** `src/demo-app/features/wizard/` - Stepper components, validation
- **🗺️ Maps Integration:** `src/demo-app/features/maps-showcase/` - Mapbox, GIS APIs
- **🏠 Landing Pages:** `src/demo-app/features/landing/` - Marketing layouts

### **API Pattern Examples:**
- `src/demo-app/features/dashboard/api/todosStatsApi.ts`
- `src/demo-app/features/todos/api/todosApi.ts`
- `src/shared/features/maps/api/buildingsApi.ts`

## 🔧 **Environment Setup**

### **1. Environment Variables**
Copy `.env.example` to `.env` and configure:

```bash
# App Mode (controls which app loads)
VITE_DEMO_MODE=false          # Set to true to see demo app

# API Configuration
VITE_API_BASE_URL=your-api-url
VITE_API_KEY=your-api-key

# Optional Features
VITE_MAPBOX_ACCESS_TOKEN=your-token  # If using maps
```

### **2. Development Commands**
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run type checking
npm run type-check

# Lint code
npm run lint
```

## 🏷️ **Naming Conventions**

### **Files & Folders**
- **Components:** `PascalCase.tsx` (HomePage.tsx, UserProfile.tsx)
- **Hooks:** `useCamelCase.ts` (useUserData.ts, useAuth.ts)
- **API Files:** `camelCaseApi.ts` (userApi.ts, ordersApi.ts)
- **Folders:** `kebab-case` (user-profile, order-history)
- **Types & Schemas:** `types.ts`, `schemas.ts`

### **Import Paths**
```typescript
// ✅ Clean imports using path aliases
import { HomePage } from '@/app/features/home'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/shared/hooks'
import apiClient from '@/shared/lib/apiClient'
```

## ⚡ **Quick Start Checklist**

For new feature development:

- [ ] Create feature folder in `src/app/features/my-feature/`
- [ ] Set up folder structure (pages, components, api, hooks, types, index.ts)
- [ ] Implement API functions and React Query hooks
- [ ] Create page components using shadcn/ui
- [ ] Add route to `src/app/routes.tsx` with lazy loading
- [ ] Use `<ProtectedRoute>` for authenticated pages
- [ ] Export feature from index.ts
- [ ] Add TypeScript types and Zod schemas as needed

## 🤝 **Contributing**

### **Code Quality Standards**
- **TypeScript:** Strict mode enabled - type everything
- **Components:** Keep lean, move business logic to custom hooks
- **Imports:** Use path aliases (@/app, @/shared, @/components)
- **Patterns:** Follow established patterns from demo examples
- **Performance:** Use React.memo, useMemo, useCallback when appropriate

### **Before Submitting**
1. Run `npm run type-check` to ensure TypeScript compliance
2. Run `npm run lint` to check code style
3. Run `npm run build` to verify production build
4. Test authentication flows and protected routes
5. Verify responsiveness across device sizes

## 🆘 **Troubleshooting**

### **Common Issues**

**Q: Import errors when using @/ aliases**
A: Ensure your IDE supports TypeScript path mapping. Check `tsconfig.json` paths configuration.

**Q: Authentication not working**
A: Verify environment variables are set and `useAuth` hook is used correctly within providers.

**Q: Build fails with type errors**
A: Run `npm run type-check` to see detailed TypeScript errors. Ensure all imports use proper types.

**Q: Styling not applied**
A: Check if CSS variables are defined in `src/styles/global.css` and Tailwind classes are used correctly.

## 📄 **License**

This template is available under the MIT License. See LICENSE file for details.

---

**💡 Remember:** This is a template repository. Create new repositories from this template and develop your production applications in the `src/app/` directory while referencing the comprehensive examples in `src/demo-app/`.

## Tech Stack

- **Framework**: React 18+
- **Build Tool**: Vite
- **Language**: TypeScript
- **Router**: React Router v6+
- **State Management**: 
  - Server State: React Query (TanStack Query)
  - UI State: Zustand
- **Forms**: React Hook Form
- **Validation**: Zod
- **HTTP Client**: Axios
- **UI Library**: shadcn/ui (Tailwind + Radix primitives)
- **Styling**: Tailwind CSS v4
- **Primary Color**: #006973

## Project Structure

```
src/
├── app/
│   ├── App.tsx                 # Main app component
│   ├── routes.tsx              # Route configuration
│   ├── providers/              # Context providers
│   │   ├── AuthProvider.tsx
│   │   └── QueryProvider.tsx
│   └── layout/                 # Layout components
│       ├── MainLayout.tsx
│       └── ProtectedRoute.tsx
├── features/                   # Feature modules
│   ├── landing/                # Landing page
│   ├── auth/                   # Authentication (login/register)
│   ├── dashboard/              # Dashboard with stats
│   └── todos/                  # Todo management
│       ├── api/                # API hooks
│       ├── components/         # Feature components
│       ├── pages/              # Feature pages
│       ├── types.ts            # Type definitions
│       └── schemas.ts          # Zod schemas
├── shared/                     # Shared resources
│   ├── components/             # Reusable components
│   ├── hooks/                  # Custom hooks
│   ├── lib/                    # Utilities
│   │   ├── apiClient.ts        # Axios instance
│   │   └── utils.ts            # Helper functions
│   ├── store/                  # Zustand stores
│   └── constants/              # App constants
├── components/ui/              # shadcn/ui components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Dialog.tsx
│   └── Navbar.tsx
└── styles/                     # Global styles
    └── global.css
```

## Features

- 🎨 **Modern UI** - Clean, responsive design with Tailwind CSS
- 🔐 **Authentication** - Login and registration pages (mock auth)
- 📊 **Dashboard** - Overview with todo statistics
- ✅ **Todo Management** - Full CRUD operations for todos
- 🔄 **Real-time Updates** - React Query for optimal data synchronization
- ✨ **Form Validation** - Zod schemas with React Hook Form
- 🎯 **Type Safety** - Full TypeScript support
- 📱 **Responsive** - Mobile-first design

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Start development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## API Integration

This app uses [JSONPlaceholder](https://jsonplaceholder.typicode.com/) for demo data. The API client is configured in `src/shared/lib/apiClient.ts`.

Note: JSONPlaceholder is a fake REST API, so:
- POST, PUT, PATCH, DELETE requests are simulated
- Data persists only during the session
- Authentication is mocked on the client side

## Pages

- `/` - Landing page with features
- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - Dashboard with todo stats (protected)
- `/manage` - Todo management page (protected)

## Architecture Decisions

- **Co-location**: Related files (components, hooks, types) are grouped by feature
- **Lazy Loading**: Route-based code splitting for optimal performance
- **Separation of Concerns**: Server state (React Query) vs UI state (Zustand)
- **Type Safety**: Zod schemas for runtime validation + TypeScript types
- **Minimal Abstraction**: Keep code clear and avoid premature optimization

## Contributing

Follow the naming conventions:
- Components: `PascalCase.tsx`
- Hooks: `useCamelCase.ts`
- Files/Folders: `kebab-case`
- Types/Schemas: `types.ts`, `schemas.ts`

## License

MIT
