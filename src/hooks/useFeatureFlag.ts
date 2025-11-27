import { useState, useEffect, useCallback } from 'react';
import {
  isFeatureEnabled,
  setFeatureFlag,
  clearFeatureFlag,
  clearAllFeatureFlags,
  getAllFeatureFlags,
  type FeatureFlagName,
} from '@/config/feature-flags';

export interface UseFeatureFlagReturn {
  isEnabled: boolean;
  enable: () => void;
  disable: () => void;
  toggle: () => void;
  reset: () => void;
}

export function useFeatureFlag(flag: FeatureFlagName): UseFeatureFlagReturn {
  const [isEnabled, setIsEnabled] = useState(() => isFeatureEnabled(flag));

  useEffect(() => {
    setIsEnabled(isFeatureEnabled(flag));
  }, [flag]);

  const enable = useCallback(() => {
    setFeatureFlag(flag, true);
    setIsEnabled(true);
  }, [flag]);

  const disable = useCallback(() => {
    setFeatureFlag(flag, false);
    setIsEnabled(false);
  }, [flag]);

  const toggle = useCallback(() => {
    const newValue = !isFeatureEnabled(flag);
    setFeatureFlag(flag, newValue);
    setIsEnabled(newValue);
  }, [flag]);

  const reset = useCallback(() => {
    clearFeatureFlag(flag);
    setIsEnabled(isFeatureEnabled(flag));
  }, [flag]);

  return { isEnabled, enable, disable, toggle, reset };
}

export interface UseFeatureFlagsReturn {
  flags: Record<FeatureFlagName, boolean>;
  isEnabled: (flag: FeatureFlagName) => boolean;
  enable: (flag: FeatureFlagName) => void;
  disable: (flag: FeatureFlagName) => void;
  toggle: (flag: FeatureFlagName) => void;
  reset: (flag: FeatureFlagName) => void;
  resetAll: () => void;
}

export function useFeatureFlags(): UseFeatureFlagsReturn {
  const [flags, setFlags] = useState<Record<FeatureFlagName, boolean>>(() =>
    getAllFeatureFlags()
  );

  const isEnabled = useCallback(
    (flag: FeatureFlagName) => flags[flag] ?? false,
    [flags]
  );

  const enable = useCallback((flag: FeatureFlagName) => {
    setFeatureFlag(flag, true);
    setFlags((prev) => ({ ...prev, [flag]: true }));
  }, []);

  const disable = useCallback((flag: FeatureFlagName) => {
    setFeatureFlag(flag, false);
    setFlags((prev) => ({ ...prev, [flag]: false }));
  }, []);

  const toggle = useCallback((flag: FeatureFlagName) => {
    const newValue = !isFeatureEnabled(flag);
    setFeatureFlag(flag, newValue);
    setFlags((prev) => ({ ...prev, [flag]: newValue }));
  }, []);

  const reset = useCallback((flag: FeatureFlagName) => {
    clearFeatureFlag(flag);
    setFlags(getAllFeatureFlags());
  }, []);

  const resetAll = useCallback(() => {
    clearAllFeatureFlags();
    setFlags(getAllFeatureFlags());
  }, []);

  return { flags, isEnabled, enable, disable, toggle, reset, resetAll };
}

export interface FeatureFlagProps {
  flag: FeatureFlagName;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function FeatureFlag({
  flag,
  children,
  fallback = null,
}: FeatureFlagProps): React.ReactNode {
  const { isEnabled } = useFeatureFlag(flag);
  return isEnabled ? children : fallback;
}

export default useFeatureFlag;
