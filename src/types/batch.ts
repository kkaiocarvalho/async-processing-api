export type BatchStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'partially_completed';

export interface BatchItemInput {
  externalId: string;
  recipient: {
    name: string;
    phone: string;
    email?: string;
  };
  payload: Record<string, unknown>;
}

export interface BatchJobData {
  batchId: string;
  webhookUrl: string;
  item: BatchItemInput;
}

export interface BatchRecord {
  batchId: string;
  webhookUrl: string;
  totalItems: number;
  queuedItems: number;
  processingItems: number;
  completedItems: number;
  failedItems: number;
  status: BatchStatus;
  createdAt: string;
  updatedAt: string;
  jobIds: string[];
}

export interface WebhookDeliveryResult {
  success: boolean;
  statusCode: number;
  body: unknown;
}
