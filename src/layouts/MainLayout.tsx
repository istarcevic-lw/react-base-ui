import { Suspense } from 'react';
import { Outlet } from '@tanstack/react-router';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { FullPageLoading } from '@/components/shared/Loading';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';

export function MainLayout() {
  return (
    <ErrorBoundary>
      <TooltipProvider delayDuration={300}>
        <Suspense fallback={<FullPageLoading />}>
          <Outlet />
        </Suspense>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            duration: 4000,
          }}
        />
      </TooltipProvider>
    </ErrorBoundary>
  );
}
