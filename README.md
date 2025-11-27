# React Base UI

A production-ready React starter blueprint with TypeScript, designed to eliminate the 2-week setup overhead for new projects.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <repository-url> my-project
cd my-project

# Install dependencies
pnpm install

# Create environment file
cp .env.example .env

# Start development server
pnpm dev
```

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Features](#-features)
- [Layouts](#-layouts)
- [Templates](#-templates)
- [Hooks](#-hooks)
- [Development Guide](#-development-guide)
- [Adding a New Feature](#-adding-a-new-feature)

## 🛠 Tech Stack

| Category             | Technology                            |
| -------------------- | ------------------------------------- |
| **Core**             | React 18, TypeScript, Vite            |
| **Routing**          | TanStack Router (file-based)          |
| **State Management** | Zustand, TanStack Query               |
| **Forms**            | TanStack Form + Zod                   |
| **UI Components**    | shadcn/ui + Radix UI + Tailwind CSS   |
| **HTTP Client**      | Axios (with JWT interceptors)         |
| **i18n**             | react-i18next                         |
| **Tables**           | TanStack Table                        |
| **Testing**          | Vitest + Testing Library + Playwright |
| **Dev Tools**        | ESLint, Prettier, Husky               |

## 📁 Project Structure

```
src/
├── components/
│   ├── shared/          # Shared components (Loading, ErrorBoundary, etc.)
│   └── ui/              # shadcn/ui components
├── config/              # App configuration (env, i18n, feature flags)
├── features/            # Feature modules (auth, resources, etc.)
│   └── [feature]/
│       ├── api/         # API hooks and functions
│       ├── components/  # Feature-specific components
│       ├── hooks/       # Feature-specific hooks
│       └── types/       # Feature-specific types
├── hooks/               # Global hooks
├── layouts/             # Layout components
├── lib/                 # Utilities (axios, query-client, utils)
├── routes/              # TanStack Router file-based routes
├── stores/              # Zustand stores
├── styles/              # Global styles
├── templates/           # Page templates (CrudPage, DashboardPage, etc.)
├── test/                # Test utilities and setup
└── types/               # Global type definitions
```

## ✨ Features

### Authentication

- JWT-based authentication with access/refresh tokens
- Auto-refresh on 401 responses
- Protected routes with auth guards
- Login/Register forms with validation

### Theming

- Dark/Light/System mode toggle
- CSS variables for easy customization
- Persisted preference in localStorage

### Internationalization

- English and Croatian translations included
- Easy to add more languages
- Browser language detection

### Feature Flags

- Environment-based feature toggles
- Runtime overrides for testing
- React hook and component for conditional rendering

## 🎨 Layouts

### MainLayout

Root layout wrapper providing:

- Error boundary
- Suspense boundary for lazy routes
- Toast notifications (Sonner)
- Tooltip provider

### DashboardLayout

Authenticated dashboard layout with:

- Collapsible sidebar navigation
- Header with user menu
- Theme/language toggles
- Responsive mobile drawer

### AuthLayout

Unauthenticated pages layout with:

- Centered card layout
- Auto-redirect if authenticated
- Theme/language toggles

## 📄 Templates

### CrudPage

Full CRUD list page template with:

- Data table with sorting, filtering, pagination
- Search functionality
- Create/Edit/View/Delete actions
- Bulk selection and actions
- Loading and error states

```tsx
<CrudPage
  title="Resources"
  createRoute="/resources/new"
  detailsRoute={(id) => `/resources/${id}`}
  data={resources}
  isLoading={isLoading}
  columns={columns}
  onDelete={handleDelete}
/>
```

### DashboardPage

Dashboard overview template with:

- Stats cards with trends
- Quick action shortcuts
- Recent activity feed
- Chart integration slots

```tsx
<DashboardPage
  stats={stats}
  quickActions={actions}
  recentActivity={activities}
  charts={<RevenueChart />}
/>
```

### DetailsPage

Detail view template with:

- Back navigation
- Edit/Delete actions
- Status badges
- Tabbed content support
- Metadata display

```tsx
<DetailsPage
  data={resource}
  title={(r) => r.name}
  backRoute="/resources"
  editRoute={(r) => `/resources/${r.id}/edit`}
  tabs={[{ id: 'overview', label: 'Overview', content: <Overview /> }]}
/>
```

## 🪝 Hooks

### usePageState

Manages common page-level state:

```tsx
const { page, pageSize, setPage, search, setSearch, queryParams } =
  usePageState();
```

### useApiRequest

TanStack Query wrapper for API calls:

```tsx
const { data, isLoading } = useApiQuery({ queryKey: ['users'], url: '/users' });
const mutation = useApiMutation({ url: '/users', method: 'post' });
```

### useToast

Sonner toast notifications:

```tsx
const { success, error, promise } = useToast();
success('Operation completed!');
```

### useFeatureFlag

Feature flag management:

```tsx
const { isEnabled } = useFeatureFlag('newDashboard');
```

### useAuth

Authentication operations:

```tsx
const { user, isAuthenticated, login, logout } = useAuth();
```

## 💻 Development Guide

### Available Scripts

```bash
pnpm dev          # Start dev server
pnpm build        # Build for production
pnpm preview      # Preview production build
pnpm lint         # Run ESLint
pnpm lint:fix     # Fix ESLint errors
pnpm format       # Format with Prettier
pnpm test         # Run unit tests
pnpm test:ui      # Run tests with UI
pnpm test:e2e     # Run E2E tests
```

### Environment Variables

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_API_TIMEOUT=30000

# Feature Flags
VITE_FEATURE_DARK_MODE=true
VITE_FEATURE_NEW_DASHBOARD=false

# i18n
VITE_DEFAULT_LOCALE=en
VITE_SUPPORTED_LOCALES=en,hr
```

## 📝 Adding a New Feature

### 1. Create Feature Structure

```bash
mkdir -p src/features/[feature]/{api,components,hooks,types}
```

### 2. Define Types

```tsx
// src/features/[feature]/types/index.ts
export interface MyEntity extends BaseEntity {
  name: string;
  // ...
}
```

### 3. Create API Hooks

```tsx
// src/features/[feature]/api/index.ts
export function useMyEntities() {
  return useQuery({
    queryKey: ['my-entities'],
    queryFn: () => api.get('/my-entities'),
  });
}
```

### 4. Create Components

```tsx
// src/features/[feature]/components/MyEntityList.tsx
export function MyEntityList() {
  const { data, isLoading } = useMyEntities();

  return (
    <CrudPage
      title="My Entities"
      data={data}
      isLoading={isLoading}
      columns={columns}
    />
  );
}
```

### 5. Add Routes

```tsx
// src/routes/_dashboard/my-entities/index.tsx
import { createFileRoute } from '@tanstack/react-router';
import { MyEntityList } from '@/features/my-entity';

export const Route = createFileRoute('/_dashboard/my-entities/')({
  component: MyEntityList,
});
```

### 6. Add Navigation

Update `src/layouts/DashboardLayout.tsx` to include the new route in navigation.

## 📚 Best Practices

1. **Use templates** - Start with CrudPage/DashboardPage/DetailsPage templates
2. **Follow feature structure** - Keep feature code isolated in feature modules
3. **Use hooks** - Leverage usePageState, useApiRequest, useToast for consistency
4. **Type everything** - Use TypeScript interfaces and Zod schemas
5. **Internationalize** - Add translation keys from the start
6. **Test** - Write unit tests with Vitest, E2E with Playwright

## 🎯 Success Criteria Mapping

- ✅ **Reusable layouts**: `MainLayout`, `DashboardLayout`, `AuthLayout` wired via TanStack Router and used across auth and dashboard feature modules.
- ✅ **Cross-cutting hooks**: `usePageState`, `useApiRequest`, `useToast`, `useFeatureFlag`, and `useAuth` are used in multiple production components (auth forms, resources list/details, dashboard).
- ✅ **Template pages**: `CrudPage`, `DashboardPage`, `DetailsPage` provide ready-made patterns for list, overview, and details screens, integrated with layouts, loading, error, and DS primitives.
- ✅ **Design system bridge**: All higher-level components are built on top of shadcn/ui + Radix primitives (`Button`, `Card`, `Input`, `Dialog`, `Table`, etc.) and Tailwind tokens; no ad‑hoc styled base components.
- ✅ **Feature-based architecture**: Features live in `src/features/*` with per-feature `api`, `components`, `hooks`, and `types`, plus shared infrastructure in `components`, `hooks`, `layouts`, `templates`, `stores`, and `lib`.
- ✅ **Auth + JWT refresh**: `axios` instance with access/refresh token management, automatic refresh on 401, and `useAuth` + `useAuthStore` for auth state.
- ✅ **Theming + i18n + flags**: Zustand-powered theme store with system/dark/light, i18next (EN/HR) with detection, and env-driven feature flags exposed via `useFeatureFlag`.

## 📄 License

MIT
