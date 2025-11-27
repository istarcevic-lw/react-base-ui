import { z } from 'zod';
import type { BaseEntity } from '@/types';

export interface Resource extends BaseEntity {
  name: string;
  description?: string;
  status: ResourceStatus;
  category: string;
  tags: string[];
  price: number;
  quantity: number;
}

export type ResourceStatus = 'active' | 'inactive' | 'pending' | 'archived';

export const resourceSchema = z.object({
  name: z
    .string()
    .min(1, 'validation:required')
    .max(100, 'validation:maxLength'),
  description: z.string().max(500, 'validation:maxLength').optional(),
  status: z.enum(['active', 'inactive', 'pending', 'archived']),
  category: z.string().min(1, 'validation:required'),
  tags: z.array(z.string()).default([]),
  price: z.number().min(0, 'validation:positive'),
  quantity: z.number().int('validation:integer').min(0, 'validation:positive'),
});

export type ResourceFormData = z.infer<typeof resourceSchema>;

export interface ResourceFilters {
  status?: ResourceStatus;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}
