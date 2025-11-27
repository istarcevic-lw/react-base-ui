import { Outlet, Navigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { useAuthStore } from '@/stores';

export function AuthLayout() {
  const { t } = useTranslation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="bg-background relative flex min-h-screen flex-col">
      <header className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center">
            <div className="bg-primary mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <span className="text-primary-foreground text-xl font-bold">
                RB
              </span>
            </div>
            <h1 className="text-2xl font-bold">{t('appName')}</h1>
          </div>

          <Outlet />
        </div>
      </main>

      <footer className="text-muted-foreground py-4 text-center text-sm">
        © {new Date().getFullYear()} {t('appName')}. All rights reserved.
      </footer>
    </div>
  );
}

export default AuthLayout;
