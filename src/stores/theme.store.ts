import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

const resolveTheme = (theme: Theme): 'light' | 'dark' => {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
};

const applyTheme = (resolvedTheme: 'light' | 'dark') => {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(resolvedTheme);
};

export const useThemeStore = create<ThemeState>()(
  devtools(
    persist(
      (set, get) => ({
        theme: 'system',
        resolvedTheme: getSystemTheme(),

        setTheme: (theme) => {
          const resolvedTheme = resolveTheme(theme);
          applyTheme(resolvedTheme);
          set({ theme, resolvedTheme });
        },

        toggleTheme: () => {
          const currentResolved = get().resolvedTheme;
          const newTheme = currentResolved === 'light' ? 'dark' : 'light';
          applyTheme(newTheme);
          set({ theme: newTheme, resolvedTheme: newTheme });
        },
      }),
      {
        name: 'theme-storage',
        onRehydrateStorage: () => (state) => {
          if (state) {
            const resolvedTheme = resolveTheme(state.theme);
            applyTheme(resolvedTheme);
            state.resolvedTheme = resolvedTheme;
          }
        },
      }
    ),
    { name: 'ThemeStore' }
  )
);

if (typeof window !== 'undefined') {
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', (e) => {
      const state = useThemeStore.getState();
      if (state.theme === 'system') {
        const newResolved = e.matches ? 'dark' : 'light';
        applyTheme(newResolved);
        useThemeStore.setState({ resolvedTheme: newResolved });
      }
    });
}

export const selectTheme = (state: ThemeState) => state.theme;
export const selectResolvedTheme = (state: ThemeState) => state.resolvedTheme;
