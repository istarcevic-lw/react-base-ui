import type { AxiosError, AxiosRequestConfig } from 'axios';

export interface ApiError {
  message: string;
  code?: string;
  statusCode: number;
  details?: Record<string, string[]>;
  timestamp?: string;
  path?: string;
}

export type ApiErrorResponse = AxiosError<ApiError>;

export interface ApiRequestOptions extends Omit<AxiosRequestConfig, 'url'> {
  url: string;
  skipAuth?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse extends AuthTokens {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export type RefreshTokenResponse = AuthTokens;

export interface CrudEndpoints {
  list: string;
  create: string;
  read: (id: string) => string;
  update: (id: string) => string;
  delete: (id: string) => string;
}

export interface ListQueryParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, unknown>;
}

export interface BulkOperationRequest<T = string> {
  ids: T[];
}

export interface BulkOperationResponse {
  success: number;
  failed: number;
  errors?: Array<{
    id: string;
    message: string;
  }>;
}
