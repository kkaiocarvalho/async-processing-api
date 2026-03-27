import { Job, Worker } from 'bullmq';
import { env } from './config/env';
import { logger } from './config/logger';
import { redis } from './config/redis';
import { BatchJobData } from './types/batch';
import { deliverToWebhook } from './services/webhook-service';
import { markBatchCompleted, markBatchFailed, markBatchProcessing } from './services/batch-service';

const worker = new Worker<BatchJobData>(
  env.QUEUE_NAME,
  async (job: Job<BatchJobData>) => {
    markBatchProcessing(job.data.batchId);
    await job.log(`Iniciando processamento do externalId=${job.data.item.externalId}`);

    const result = await deliverToWebhook(job.data.webhookUrl, job.data.item);

    if (!result.success) {
      await job.log(`Falha no webhook: status=${result.statusCode}`);
      throw new Error(`Webhook retornou status ${result.statusCode}`);
    }

    await job.log(`Entrega concluída com status=${result.statusCode}`);
    markBatchCompleted(job.data.batchId);

    return result;
  },
  {
    connection: redis,
    concurrency: env.WORKER_CONCURRENCY
  }
);

worker.on('completed', (job) => {
  logger.info({ jobId: job?.id }, 'Job completed');
});

worker.on('failed', async (job, error) => {
  logger.error({ jobId: job?.id, error: error.message }, 'Job failed');

  if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) {
    markBatchFailed(job.data.batchId);
  }
});

logger.info('Worker started');
