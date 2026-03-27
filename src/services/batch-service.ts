import { nanoid } from 'nanoid';
import { batchQueue } from '../queues/batch-queue';
import { BatchItemInput } from '../types/batch';
import { batchStore } from './batch-store';
import { env } from '../config/env';

export async function createBatch(params: { webhookUrl?: string; items: BatchItemInput[] }) {
  const batchId = `batch_${nanoid(10)}`;
  const webhookUrl = params.webhookUrl ?? env.DEFAULT_WEBHOOK_URL;

  const jobs = await Promise.all(
    params.items.map((item) =>
      batchQueue.add('deliver-webhook', {
        batchId,
        webhookUrl,
        item
      })
    )
  );

  const record = batchStore.create({
    batchId,
    webhookUrl,
    totalItems: params.items.length,
    queuedItems: params.items.length,
    processingItems: 0,
    completedItems: 0,
    failedItems: 0,
    status: 'queued',
    jobIds: jobs.map((job) => String(job.id))
  });

  return {
    batch: record,
    jobs: jobs.map((job) => ({ id: String(job.id), name: job.name }))
  };
}

export function markBatchProcessing(batchId: string): void {
  batchStore.update(batchId, (current) => ({
    ...current,
    queuedItems: Math.max(0, current.queuedItems - 1),
    processingItems: current.processingItems + 1,
    status: 'processing'
  }));
}

export function markBatchCompleted(batchId: string): void {
  batchStore.update(batchId, (current) => {
    const completedItems = current.completedItems + 1;
    const processingItems = Math.max(0, current.processingItems - 1);
    const allDone = completedItems + current.failedItems === current.totalItems;

    return {
      ...current,
      completedItems,
      processingItems,
      status: allDone ? (current.failedItems > 0 ? 'partially_completed' : 'completed') : 'processing'
    };
  });
}

export function markBatchFailed(batchId: string): void {
  batchStore.update(batchId, (current) => {
    const failedItems = current.failedItems + 1;
    const processingItems = Math.max(0, current.processingItems - 1);
    const allDone = current.completedItems + failedItems === current.totalItems;

    return {
      ...current,
      failedItems,
      processingItems,
      status: allDone ? (current.completedItems > 0 ? 'partially_completed' : 'failed') : 'processing'
    };
  });
}
