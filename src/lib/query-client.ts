import { QueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

const defaultErrorHandler = (error: unknown) => {
  const axiosError = error as AxiosError<{ message?: string }>;
  const message =
    axiosError.response?.data?.message ||
    axiosError.message ||
    'An unexpected error occurred';
  console.error('Query error:', message);
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: (failureCount, error) => {
        const axiosError = error as AxiosError;
        if (
          axiosError.response?.status &&
          axiosError.response.status >= 400 &&
          axiosError.response.status < 500 &&
          axiosError.response.status !== 408
        ) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      onError: defaultErrorHandler,
      retry: 1,
    },
  },
});

export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
  },
  resources: {
    all: ['resources'] as const,
    lists: () => [...queryKeys.resources.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.resources.lists(), filters] as const,
    details: () => [...queryKeys.resources.all, 'detail'] as const,
    detail: (id: string | number) =>
      [...queryKeys.resources.details(), id] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    stats: () => [...queryKeys.dashboard.all, 'stats'] as const,
    charts: (type: string) =>
      [...queryKeys.dashboard.all, 'charts', type] as const,
  },
} as const;

export type QueryKeys = typeof queryKeys;

export default queryClient;
