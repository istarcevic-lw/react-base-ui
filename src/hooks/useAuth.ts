import { useCallback } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/stores';
import { tokenUtils } from '@/lib/axios';
import { useApiMutation } from './useApiRequest';
import { useToast } from './useToast';
import type {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from '@/types';

export interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  loginMutation: ReturnType<typeof useApiMutation<LoginResponse, LoginRequest>>;
  registerMutation: ReturnType<
    typeof useApiMutation<LoginResponse, RegisterRequest>
  >;
}

export function useAuth(): UseAuthReturn {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const {
    user,
    isAuthenticated,
    isLoading,
    login: setLogin,
    logout: clearAuth,
    updateUser,
  } = useAuthStore();

  const loginMutation = useApiMutation<LoginResponse, LoginRequest>({
    url: '/auth/login',
    method: 'post',
    onSuccess: (data) => {
      tokenUtils.setTokens(data.accessToken, data.refreshToken);
      setLogin(data.user as User);
      success(t('login.success', 'Welcome back!'));
      navigate({ to: '/dashboard' });
    },
    onError: (err) => {
      showError(
        err.response?.data?.message || t('errors.loginFailed', 'Login failed')
      );
    },
  });

  const registerMutation = useApiMutation<LoginResponse, RegisterRequest>({
    url: '/auth/register',
    method: 'post',
    onSuccess: (data) => {
      tokenUtils.setTokens(data.accessToken, data.refreshToken);
      setLogin(data.user as User);
      success(t('register.success', 'Account created successfully!'));
      navigate({ to: '/dashboard' });
    },
    onError: (err) => {
      showError(
        err.response?.data?.message ||
          t('errors.registerFailed', 'Registration failed')
      );
    },
  });

  const updateProfileMutation = useApiMutation<User, Partial<User>>({
    url: '/auth/profile',
    method: 'patch',
    onSuccess: (data) => {
      updateUser(data);
      success(t('profile.updateSuccess', 'Profile updated'));
    },
    onError: (err) => {
      showError(
        err.response?.data?.message ||
          t('errors.updateFailed', 'Failed to update profile')
      );
    },
  });

  const login = useCallback(
    async (credentials: LoginRequest) => {
      await loginMutation.mutateAsync(credentials);
    },
    [loginMutation]
  );

  const register = useCallback(
    async (data: RegisterRequest) => {
      await registerMutation.mutateAsync(data);
    },
    [registerMutation]
  );

  const logout = useCallback(() => {
    tokenUtils.clearTokens();
    clearAuth();
    success(t('logout.success', 'Logged out successfully'));
    navigate({ to: '/login' });
  }, [clearAuth, success, navigate, t]);

  const updateProfile = useCallback(
    async (data: Partial<User>) => {
      await updateProfileMutation.mutateAsync(data);
    },
    [updateProfileMutation]
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
    loginMutation,
    registerMutation,
  };
}

export default useAuth;
