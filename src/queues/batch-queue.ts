import { Queue } from 'bullmq';
import { env } from '../config/env';
import { redis } from '../config/redis';
import { BatchJobData } from '../types/batch';

export const batchQueue = new Queue<BatchJobData>(env.QUEUE_NAME, {
  connection: redis,
  defaultJobOptions: {
    attempts: env.DEFAULT_MAX_ATTEMPTS,
    backoff: {
      type: 'exponential',
      delay: env.DEFAULT_BACKOFF_MS
    },
    removeOnComplete: 200,
    removeOnFail: 500
  }
});
