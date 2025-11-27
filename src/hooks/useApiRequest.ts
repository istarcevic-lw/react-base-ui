import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
  type QueryKey,
} from '@tanstack/react-query';
import type { AxiosError, AxiosRequestConfig } from 'axios';
import api from '@/lib/axios';
import type { ApiError } from '@/types';

async function fetchData<T>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await api.get<T>(url, config);
  return response.data;
}

async function mutateData<TData, TVariables>(
  url: string,
  method: 'post' | 'put' | 'patch' | 'delete',
  variables?: TVariables,
  config?: AxiosRequestConfig
): Promise<TData> {
  const response = await api[method]<TData>(url, variables, config);
  return response.data;
}

export interface UseApiQueryOptions<TData> extends Omit<
  UseQueryOptions<TData, AxiosError<ApiError>>,
  'queryFn'
> {
  url: string;
  params?: Record<string, unknown>;
  config?: AxiosRequestConfig;
}

export function useApiQuery<TData>({
  url,
  params,
  config,
  ...queryOptions
}: UseApiQueryOptions<TData>) {
  return useQuery<TData, AxiosError<ApiError>>({
    queryFn: () =>
      fetchData<TData>(url, {
        ...config,
        params,
      }),
    ...queryOptions,
  });
}

export interface UseApiMutationOptions<TData, TVariables> extends Omit<
  UseMutationOptions<TData, AxiosError<ApiError>, TVariables>,
  'mutationFn'
> {
  url: string | ((variables: TVariables) => string);
  method?: 'post' | 'put' | 'patch' | 'delete';
  config?: AxiosRequestConfig;
}

export function useApiMutation<TData, TVariables = void>({
  url,
  method = 'post',
  config,
  ...mutationOptions
}: UseApiMutationOptions<TData, TVariables>) {
  return useMutation<TData, AxiosError<ApiError>, TVariables>({
    mutationFn: (variables) => {
      const resolvedUrl = typeof url === 'function' ? url(variables) : url;
      return mutateData<TData, TVariables>(
        resolvedUrl,
        method,
        method !== 'delete' ? variables : undefined,
        config
      );
    },
    ...mutationOptions,
  });
}

export interface UseCrudOptions {
  baseUrl: string;
  queryKey: QueryKey;
}

export function useCrudMutations<TData extends { id: string }>({
  baseUrl,
  queryKey,
}: UseCrudOptions) {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey });
  };

  const create = useApiMutation<TData, Partial<TData>>({
    url: baseUrl,
    method: 'post',
    onSuccess: invalidate,
  });

  const update = useApiMutation<TData, { id: string; data: Partial<TData> }>({
    url: (variables) => `${baseUrl}/${variables.id}`,
    method: 'put',
    onSuccess: invalidate,
  });

  const patch = useApiMutation<TData, { id: string; data: Partial<TData> }>({
    url: (variables) => `${baseUrl}/${variables.id}`,
    method: 'patch',
    onSuccess: invalidate,
  });

  const remove = useApiMutation<void, string>({
    url: (id) => `${baseUrl}/${id}`,
    method: 'delete',
    onSuccess: invalidate,
  });

  return {
    create,
    update,
    patch,
    remove,
    invalidate,
  };
}

export { useQuery, useMutation, useQueryClient };
