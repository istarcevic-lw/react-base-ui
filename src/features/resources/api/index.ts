import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { queryKeys } from '@/lib/query-client';
import { env } from '@/config/env';
import type { PaginatedResponse, ListQueryParams } from '@/types';
import type { Resource, ResourceFormData, ResourceFilters } from '../types';

const RESOURCES_URL = '/resources';

const mockResources: Resource[] = [
  {
    id: '1',
    name: 'Demo Sensor',
    status: 'active',
    category: 'Sensors',
    tags: ['temperature', 'demo'],
    price: 199,
    quantity: 25,
    description: 'Example IoT sensor resource used for the base UI demo.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Gateway Device',
    status: 'pending',
    category: 'Gateways',
    tags: ['edge', 'gateway'],
    price: 499,
    quantity: 8,
    description: 'Edge gateway device for connecting field sensors.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let resourcesStore: Resource[] = [...mockResources];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchResourcesMock(
  params?: ListQueryParams & ResourceFilters
): Promise<PaginatedResponse<Resource>> {
  await delay(300);

  let filtered = [...resourcesStore];

  if (params?.search) {
    const s = params.search.toLowerCase();
    filtered = filtered.filter((r) => {
      const name = r.name.toLowerCase();
      const desc = (r.description ?? '').toLowerCase();
      const category = r.category.toLowerCase();
      return name.includes(s) || desc.includes(s) || category.includes(s);
    });
  }

  if (params?.status) {
    filtered = filtered.filter((r) => r.status === params.status);
  }

  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 10;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const pageItems = filtered.slice(start, end);

  return {
    data: pageItems,
    meta: {
      page,
      pageSize,
      totalItems: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
    },
  };
}

async function fetchResourceMock(id: string): Promise<Resource> {
  await delay(200);
  const resource = resourcesStore.find((r) => r.id === id);
  if (!resource) throw new Error('Resource not found');
  return resource;
}

async function createResourceMock(data: ResourceFormData): Promise<Resource> {
  await delay(300);
  const now = new Date().toISOString();
  const resource: Resource = {
    id: String(Date.now()),
    createdAt: now,
    updatedAt: now,
    ...data,
  };
  resourcesStore = [resource, ...resourcesStore];
  return resource;
}

async function updateResourceMock(
  id: string,
  data: Partial<ResourceFormData>
): Promise<Resource> {
  await delay(300);
  const idx = resourcesStore.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Resource not found');
  const updated: Resource = {
    ...resourcesStore[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  resourcesStore[idx] = updated;
  return updated;
}

async function deleteResourceMock(id: string): Promise<void> {
  await delay(200);
  resourcesStore = resourcesStore.filter((r) => r.id !== id);
}

async function bulkDeleteResourcesMock(ids: string[]): Promise<void> {
  await delay(300);
  const idsSet = new Set(ids);
  resourcesStore = resourcesStore.filter((r) => !idsSet.has(r.id));
}

async function fetchResources(
  params?: ListQueryParams & ResourceFilters
): Promise<PaginatedResponse<Resource>> {
  if (env.VITE_USE_API_MOCKS) return fetchResourcesMock(params);
  const response = await api.get<PaginatedResponse<Resource>>(RESOURCES_URL, {
    params,
  });
  return response.data;
}

async function fetchResource(id: string): Promise<Resource> {
  if (env.VITE_USE_API_MOCKS) return fetchResourceMock(id);
  const response = await api.get<Resource>(`${RESOURCES_URL}/${id}`);
  return response.data;
}

async function createResource(data: ResourceFormData): Promise<Resource> {
  if (env.VITE_USE_API_MOCKS) return createResourceMock(data);
  const response = await api.post<Resource>(RESOURCES_URL, data);
  return response.data;
}

async function updateResource(
  id: string,
  data: Partial<ResourceFormData>
): Promise<Resource> {
  if (env.VITE_USE_API_MOCKS) return updateResourceMock(id, data);
  const response = await api.put<Resource>(`${RESOURCES_URL}/${id}`, data);
  return response.data;
}

async function deleteResource(id: string): Promise<void> {
  if (env.VITE_USE_API_MOCKS) return deleteResourceMock(id);
  await api.delete(`${RESOURCES_URL}/${id}`);
}

async function bulkDeleteResources(ids: string[]): Promise<void> {
  if (env.VITE_USE_API_MOCKS) return bulkDeleteResourcesMock(ids);
  await api.post(`${RESOURCES_URL}/bulk-delete`, { ids });
}

export function useResources(params?: ListQueryParams & ResourceFilters) {
  return useQuery({
    queryKey: queryKeys.resources.list(
      params as Record<string, unknown> | undefined
    ),
    queryFn: () => fetchResources(params),
  });
}

export function useResource(id: string) {
  return useQuery({
    queryKey: queryKeys.resources.detail(id),
    queryFn: () => fetchResource(id),
    enabled: !!id,
  });
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resources.lists() });
    },
  });
}

export function useUpdateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ResourceFormData>;
    }) => updateResource(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resources.lists() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.resources.detail(id),
      });
    },
  });
}

export function useDeleteResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resources.lists() });
    },
  });
}

export function useBulkDeleteResources() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkDeleteResources,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resources.lists() });
    },
  });
}
