import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().optional(),
  API_KEY: z.string().min(1),
  QUEUE_NAME: z.string().default('bulk-webhook-queue'),
  DEFAULT_WEBHOOK_URL: z.string().url(),
  DEFAULT_MAX_ATTEMPTS: z.coerce.number().default(4),
  DEFAULT_BACKOFF_MS: z.coerce.number().default(3000),
  WORKER_CONCURRENCY: z.coerce.number().default(5)
});

export const env = envSchema.parse(process.env);
