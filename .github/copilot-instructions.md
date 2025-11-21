# GitHub Copilot Instructions

## Project Context
You are working on a repository created from the **React Base App Template**. This template provides a clean, production-ready React application with a complete demo app for reference.

## 🎯 **PRIMARY DIRECTIVE**
**DEVELOP ONLY IN `src/app/`** - This is the clean production application where all new features should be built.

## 🏗️ **Architecture Overview**
```
src/
├── app/              # 🎯 YOUR DEVELOPMENT TARGET (clean production app)
├── demo-app/         # 📚 REFERENCE ONLY (full-featured examples)
└── shared/           # 🔧 USE FREELY (reusable infrastructure)
```

## 📋 **Development Rules**

### ✅ **DO:**
- Create features under `src/app/features/`
- Reference patterns from `src/demo-app/` 
- Use components from `src/shared/`
- Add routes to `src/app/routes.tsx`
- Use lazy loading: `lazy(() => import('@/app/features/my-feature'))`

### ❌ **DON'T:**
- Modify anything in `src/demo-app/`
- Create features outside `src/app/features/`
- Add routes to `src/demo-app/routes.tsx`

## 🚀 **Feature Development Pattern**

### 1. Feature Structure
```
src/app/features/my-feature/
├── pages/           # Page components
├── components/      # Feature-specific components
├── api/            # API functions + React Query hooks
├── hooks/          # Custom React hooks
├── types.ts        # TypeScript definitions
├── schemas.ts      # Zod validation schemas
└── index.ts        # Feature exports
```

### 2. API Development Pattern
**File:** `src/app/features/my-feature/api/myFeatureApi.ts`

```typescript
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
    mutationFn: createItem,
    onSuccess: () => {
      // Handle success
    }
  })
}
```

### 3. Export from `api/index.ts`
```typescript
export * from './myFeatureApi'
```

## 🧱 **Infrastructure Usage**

### API Clients
```typescript
// For production APIs
import apiClient from '@/shared/lib/apiClient'

// For reference only (demo)
import demoApiClient from '@/shared/lib/demoApiClient'
```

### Authentication
```typescript
import { useAuth } from '@/shared/hooks'

const { isAuthenticated, user, logout } = useAuth()
```

### UI Components (Priority Order)
```typescript
// 1. First choice - shadcn/ui components
import { Button, Card, Input } from '@/components/ui'

// 2. Second choice - shared project components
import { PerseNavbar, PersePagination } from '@/shared/components'

// 3. Last resort - create custom component
```

### Protected Routes
```typescript
import { ProtectedRoute } from '@/shared/layout'

// In routes.tsx
{
  path: 'my-feature',
  element: (
    <ProtectedRoute>
      <MyFeaturePage />
    </ProtectedRoute>
  ),
}
```

### Forms & Validation
```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email')
})

const form = useForm({
  resolver: zodResolver(schema)
})
```

## 🎨 **UI & Styling Guidelines**

### Component Hierarchy
1. **Use shadcn/ui first:** `@/components/ui/button`
2. **Check shared components:** `@/shared/components`
3. **Create custom only if needed**

### Styling Approach
```typescript
// ✅ Good - Use CSS variables
className="bg-primary text-primary-foreground"
style={{ color: 'var(--color-accent)' }}

// ❌ Avoid - Hard-coded colors
className="bg-blue-500 text-white"
```

### CSS Variables
- Add new variables to `src/styles/global.css`
- Use semantic naming: `--color-brand-primary`
- Reference existing variables for consistency

## 📚 **Reference Examples**
Study these demo patterns but **never modify** them:

- **Dashboard:** `src/demo-app/features/dashboard/` - Stats, charts
- **CRUD Operations:** `src/demo-app/features/todos/` - Tables, filtering
- **Forms:** `src/demo-app/features/wizard/` - Multi-step forms
- **Maps:** `src/demo-app/features/maps-showcase/` - Mapbox integration
- **API Patterns:** 
  - `src/demo-app/features/dashboard/api/todosStatsApi.ts`
  - `src/demo-app/features/todos/api/todosApi.ts`
  - `src/shared/features/maps/api/buildingsApi.ts`

## 🏷️ **Naming Conventions**

### Files
- **Components:** `PascalCase.tsx` (HomePage.tsx)
- **Hooks:** `useCamelCase.ts` (useUserData.ts)
- **API Files:** `camelCaseApi.ts` (userApi.ts)
- **Folders:** `kebab-case` (user-profile)

### Imports
```typescript
// ✅ Clean imports with path aliases
import { HomePage } from '@/app/features/home'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/shared/hooks'
```

## ⚡ **Quick Start Checklist**
- [ ] Create feature folder in `src/app/features/`
- [ ] Follow feature structure (pages, components, api, hooks, types, index)
- [ ] Use `apiClient` from `@/shared/lib/apiClient`
- [ ] Implement API pattern (functions + React Query hooks)
- [ ] Add route to `src/app/routes.tsx` with lazy loading
- [ ] Use shadcn/ui components from `@/components/ui`
- [ ] Wrap protected routes with `<ProtectedRoute>`
- [ ] Export feature from `index.ts`

## 🔍 **Code Quality Standards**
- **TypeScript strict mode** - Type everything
- **Component/logic separation** - Business logic in hooks
- **Clean imports** - Use path aliases
- **Established patterns** - Follow demo examples
- **Performance** - Use React.memo, useMemo, useCallback when needed