import type { ReactElement } from 'react';
import { toast as sonnerToast, type ExternalToast } from 'sonner';
import type { ToastType } from '@/types';

export interface ToastOptions extends ExternalToast {
  type?: ToastType;
}

export interface UseToastReturn {
  toast: (message: string, options?: ToastOptions) => string | number;
  success: (message: string, options?: ExternalToast) => string | number;
  error: (message: string, options?: ExternalToast) => string | number;
  warning: (message: string, options?: ExternalToast) => string | number;
  info: (message: string, options?: ExternalToast) => string | number;
  loading: (message: string, options?: ExternalToast) => string | number;
  promise: typeof sonnerToast.promise;
  dismiss: (toastId?: string | number) => void;
  custom: (jsx: ReactElement, options?: ExternalToast) => string | number;
}

export function useToast(): UseToastReturn {
  const toast = (message: string, options?: ToastOptions) => {
    const { type, ...rest } = options || {};

    switch (type) {
      case 'success':
        return sonnerToast.success(message, rest);
      case 'error':
        return sonnerToast.error(message, rest);
      case 'warning':
        return sonnerToast.warning(message, rest);
      case 'info':
        return sonnerToast.info(message, rest);
      default:
        return sonnerToast(message, rest);
    }
  };

  return {
    toast,
    success: sonnerToast.success,
    error: sonnerToast.error,
    warning: sonnerToast.warning,
    info: sonnerToast.info,
    loading: sonnerToast.loading,
    promise: sonnerToast.promise,
    dismiss: sonnerToast.dismiss,
    custom: (jsx: ReactElement, options?: ExternalToast) =>
      sonnerToast.custom(() => jsx, options),
  };
}

export { sonnerToast };

export default useToast;
