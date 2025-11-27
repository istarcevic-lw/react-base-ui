import { env } from './env';

export type FeatureFlagName =
  | 'darkMode'
  | 'analytics'
  | 'newDashboard'
  | 'experimentalTable';

const featureFlags: Record<FeatureFlagName, boolean> = {
  darkMode: env.VITE_FEATURE_DARK_MODE,
  analytics: env.VITE_FEATURE_ANALYTICS,
  newDashboard: env.VITE_FEATURE_NEW_DASHBOARD,
  experimentalTable: env.VITE_FEATURE_EXPERIMENTAL_TABLE,
};

const runtimeOverrides: Partial<Record<FeatureFlagName, boolean>> = {};

export function isFeatureEnabled(flag: FeatureFlagName): boolean {
  if (flag in runtimeOverrides) {
    return runtimeOverrides[flag]!;
  }

  if (typeof window !== 'undefined') {
    const localOverride = localStorage.getItem(`ff_${flag}`);
    if (localOverride !== null) {
      return localOverride === 'true';
    }
  }

  return featureFlags[flag] ?? false;
}

export function setFeatureFlag(flag: FeatureFlagName, enabled: boolean): void {
  runtimeOverrides[flag] = enabled;
}

export function clearFeatureFlag(flag: FeatureFlagName): void {
  delete runtimeOverrides[flag];
}

export function clearAllFeatureFlags(): void {
  (Object.keys(runtimeOverrides) as FeatureFlagName[]).forEach((key) => {
    delete runtimeOverrides[key];
  });
}

export function getAllFeatureFlags(): Record<FeatureFlagName, boolean> {
  return (Object.keys(featureFlags) as FeatureFlagName[]).reduce(
    (acc, flag) => {
      acc[flag] = isFeatureEnabled(flag);
      return acc;
    },
    {} as Record<FeatureFlagName, boolean>
  );
}

if (typeof window !== 'undefined') {
  (
    window as Window & { toggleFeature?: (flag: string) => void }
  ).toggleFeature = (flag: string) => {
    const currentValue = localStorage.getItem(`ff_${flag}`);
    const newValue = currentValue === 'true' ? 'false' : 'true';
    localStorage.setItem(`ff_${flag}`, newValue);
    console.warn(
      `Feature "${flag}" is now ${newValue === 'true' ? 'enabled' : 'disabled'}. Refresh to see changes.`
    );
  };
}

export default featureFlags;
