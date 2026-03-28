import { z } from 'zod';

const EnvSchema = z.object({
  VITE_API_BASE_URL: z.string().url(),
  VITE_AUTH_DOMAIN: z.string().min(1),
  VITE_ENABLE_ANALYTICS: z.enum(['true', 'false']).transform((v) => v === 'true'),
});

export const env = EnvSchema.parse(import.meta.env);
