import { z } from 'zod';

const envSchema = z.object({
  VITE_APP_NAME: z.string().default('React Base UI'),
  VITE_APP_VERSION: z.string().default('1.0.0'),
  VITE_API_BASE_URL: z.string().url().default('http://localhost:8080/api/v1'),
  VITE_API_TIMEOUT: z.coerce.number().default(30000),

  // Feature flags / booleans – accept string or boolean, output boolean
  VITE_USE_API_MOCKS: z
    .union([z.string(), z.boolean()])
    .transform((v) => (typeof v === 'string' ? v === 'true' : v))
    .default(true),
  VITE_FEATURE_DARK_MODE: z
    .union([z.string(), z.boolean()])
    .transform((v) => (typeof v === 'string' ? v === 'true' : v))
    .default(true),
  VITE_FEATURE_ANALYTICS: z
    .union([z.string(), z.boolean()])
    .transform((v) => (typeof v === 'string' ? v === 'true' : v))
    .default(false),
  VITE_FEATURE_NEW_DASHBOARD: z
    .union([z.string(), z.boolean()])
    .transform((v) => (typeof v === 'string' ? v === 'true' : v))
    .default(false),
  VITE_FEATURE_EXPERIMENTAL_TABLE: z
    .union([z.string(), z.boolean()])
    .transform((v) => (typeof v === 'string' ? v === 'true' : v))
    .default(false),
  VITE_DEFAULT_LOCALE: z.string().default('en'),
  VITE_SUPPORTED_LOCALES: z.string().default('en,hr'),
  VITE_AUTH_TOKEN_KEY: z.string().default('auth_token'),
  VITE_AUTH_REFRESH_TOKEN_KEY: z.string().default('refresh_token'),
});

const parseEnv = () => {
  const parsed = envSchema.safeParse(import.meta.env);

  if (!parsed.success) {
    console.error(
      '❌ Invalid environment variables:',
      parsed.error.flatten().fieldErrors
    );
    throw new Error('Invalid environment variables');
  }

  return parsed.data;
};

export const env = parseEnv();

export const isDev = import.meta.env.DEV;
export const isProd = import.meta.env.PROD;
export const mode = import.meta.env.MODE;

export type Env = z.infer<typeof envSchema>;
