# React Todo App

A modern, feature-rich todo application built with React 18, TypeScript, Vite, and the JSONPlaceholder API.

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

4. Open [http://localhost:5173](http://localhost:5173) in your browser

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
