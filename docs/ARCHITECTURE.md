# Architecture Documentation

## Overview

This document describes the architectural decisions and patterns used in the React Base UI blueprint.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Application                              │
├─────────────────────────────────────────────────────────────────┤
│  Routes (TanStack Router)                                       │
│  ├── _auth (AuthLayout)                                         │
│  │   ├── /login                                                 │
│  │   └── /register                                              │
│  └── _dashboard (DashboardLayout) [Protected]                   │
│      ├── /dashboard                                             │
│      └── /resources/*                                           │
├─────────────────────────────────────────────────────────────────┤
│  Features (Domain Modules)                                      │
│  ├── auth/           - Authentication feature                   │
│  └── resources/      - Example CRUD feature                     │
├─────────────────────────────────────────────────────────────────┤
│  Templates (Page Patterns)                                      │
│  ├── CrudPage        - List with table, search, actions        │
│  ├── DashboardPage   - Stats, charts, quick actions            │
│  └── DetailsPage     - Detail view with tabs                   │
├─────────────────────────────────────────────────────────────────┤
│  Shared Infrastructure                                          │
│  ├── Components (UI primitives from shadcn/ui)                 │
│  ├── Hooks (usePageState, useApiRequest, useToast, etc.)       │
│  ├── Stores (Zustand - auth, theme)                            │
│  └── Lib (axios, query-client, utils)                          │
└─────────────────────────────────────────────────────────────────┘
```

## Folder Structure Philosophy

### Feature-Based Organization

Each feature is a self-contained module:

```
features/
└── [feature-name]/
    ├── api/           # API hooks (TanStack Query)
    ├── components/    # Feature-specific components
    ├── hooks/         # Feature-specific hooks
    ├── types/         # TypeScript interfaces & Zod schemas
    └── index.ts       # Public exports
```

**Benefits:**

- Clear boundaries between features
- Easy to add/remove features
- Promotes code colocation
- Simplifies code ownership

### Shared Code

Shared code lives at the root of `src/`:

```
src/
├── components/        # Reusable UI components
├── hooks/            # Cross-cutting hooks
├── layouts/          # Layout components
├── templates/        # Page templates
├── stores/           # Global state
├── lib/              # Utilities
└── types/            # Global types
```

## Data Flow

### State Management Strategy

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Server State  │     │   Client State  │     │   UI State      │
│  (TanStack      │     │   (Zustand)     │     │   (React)       │
│   Query)        │     │                 │     │                 │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ - API responses │     │ - Auth state    │     │ - Form inputs   │
│ - Cached data   │     │ - Theme         │     │ - Modal open    │
│ - Loading state │     │ - User prefs    │     │ - Selection     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

**Guidelines:**

- **Server state** → TanStack Query (caching, sync, background updates)
- **Global client state** → Zustand (auth, theme, user preferences)
- **Local UI state** → React useState/useReducer

### Data Fetching Pattern

```tsx
// 1. Define API function
async function fetchResources(params) {
  return api.get('/resources', { params });
}

// 2. Create query hook
export function useResources(params) {
  return useQuery({
    queryKey: ['resources', params],
    queryFn: () => fetchResources(params),
  });
}

// 3. Use in component
function ResourcesList() {
  const { data, isLoading, error } = useResources(params);
  // ...
}
```

## Routing Architecture

### TanStack Router File-Based Routing

```
routes/
├── __root.tsx           # Root layout (MainLayout)
├── index.tsx            # / → redirect to /dashboard
├── _auth.tsx            # Auth layout wrapper
├── _auth/
│   ├── login.tsx        # /login
│   └── register.tsx     # /register
├── _dashboard.tsx       # Dashboard layout wrapper (protected)
└── _dashboard/
    ├── dashboard.tsx    # /dashboard
    └── resources/
        ├── index.tsx    # /resources
        └── $resourceId.tsx  # /resources/:id
```

### Route Protection

```tsx
// _dashboard.tsx
export const Route = createFileRoute('/_dashboard')({
  beforeLoad: () => {
    if (!useAuthStore.getState().isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
  component: DashboardLayout,
});
```

## Authentication Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Login   │────▶│  API     │────▶│ Store    │────▶│ Navigate │
│  Form    │     │ Request  │     │ Tokens   │     │ Dashboard│
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │
                      ▼
              ┌──────────────┐
              │ Set Tokens   │
              │ in Storage   │
              └──────────────┘

Token Refresh Flow:
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  401     │────▶│ Refresh  │────▶│ Update   │────▶│ Retry    │
│ Response │     │ Token    │     │ Tokens   │     │ Request  │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
```

## Component Architecture

### Layout Hierarchy

```
MainLayout (root)
├── ErrorBoundary
├── Suspense
├── TooltipProvider
├── Toaster
│
└── AuthLayout OR DashboardLayout
    │
    └── Page Component (from template)
        │
        └── Feature Components
            │
            └── UI Primitives (shadcn/ui)
```

### Template Pattern

Templates are high-level page components:

```tsx
// Template receives data and configuration
<CrudPage
  title="Resources"
  data={resources}
  columns={columns}
  onDelete={handleDelete}
/>

// Template handles:
// - Layout structure
// - Loading/error states
// - Common interactions
// - Consistent styling
```

## Design System Integration

### shadcn/ui + Tailwind CSS

All UI components are built on shadcn/ui primitives:

```tsx
// components/ui/ - shadcn components
Button, Card, Input, Dialog, Table, ...

// Styling with Tailwind + CSS variables
<Button variant="default" size="lg" />
// Uses: bg-primary text-primary-foreground
// Which maps to: hsl(var(--primary))
```

### Theming

```css
/* Light mode */
:root {
  --primary: 222.2 47.4% 11.2%;
  --background: 0 0% 100%;
}

/* Dark mode */
.dark {
  --primary: 210 40% 98%;
  --background: 222.2 84% 4.9%;
}
```

Theme is toggled via Zustand store and applied to `<html>` class.

## Internationalization

### Structure

```
public/locales/
├── en/
│   ├── common.json
│   ├── auth.json
│   ├── dashboard.json
│   ├── errors.json
│   └── validation.json
└── hr/
    └── ... (same structure)
```

### Usage

```tsx
const { t } = useTranslation('common');
// t('actions.save') → "Save" / "Spremi"
```

## Feature Flags

### Configuration

```typescript
// Environment-based
VITE_FEATURE_NEW_DASHBOARD = true;

// Runtime toggle
setFeatureFlag('newDashboard', true);
```

### Usage

```tsx
// Hook
const { isEnabled } = useFeatureFlag('newDashboard');

// Component
<FeatureFlag flag="newDashboard" fallback={<OldDashboard />}>
  <NewDashboard />
</FeatureFlag>;
```

## Error Handling

### Layers

1. **Component level** - Try/catch in event handlers
2. **Query level** - TanStack Query error state
3. **Global level** - Error boundary

```tsx
// Query error handling
const { error, isError } = useQuery(...);
if (isError) return <ErrorState error={error} />;

// Error boundary catches unhandled errors
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

## Testing Strategy

### Unit Tests (Vitest)

```tsx
// Component tests
describe('Button', () => {
  it('renders correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
});

// Hook tests
describe('useAuth', () => {
  it('logs in user', async () => {
    const { result } = renderHook(() => useAuth());
    await result.current.login(credentials);
    expect(result.current.isAuthenticated).toBe(true);
  });
});
```

### E2E Tests (Playwright)

```tsx
test('user can login', async ({ page }) => {
  await page.goto('/login');
  await page.fill('[name="email"]', 'user@example.com');
  await page.fill('[name="password"]', 'password');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
```

## Performance Considerations

### Code Splitting

- Routes are lazy loaded by TanStack Router
- Heavy components can use React.lazy()

### Query Optimization

```tsx
// Stale time prevents refetching
staleTime: 1000 * 60 * 5, // 5 minutes

// Background updates on window focus
refetchOnWindowFocus: false,
```

### Rendering Optimization

- Zustand selectors for minimal re-renders
- useMemo/useCallback where needed
- React.memo for expensive components

## Security Considerations

1. **Token storage** - localStorage (consider httpOnly cookies for production)
2. **XSS prevention** - React escapes by default
3. **CSRF** - Include tokens in requests
4. **Input validation** - Zod schemas on all forms
5. **API errors** - Never expose stack traces
