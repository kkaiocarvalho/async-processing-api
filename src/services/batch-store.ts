import { BatchRecord } from '../types/batch';
import { nowIso } from '../utils/time';

const batches = new Map<string, BatchRecord>();

export const batchStore = {
  create(record: Omit<BatchRecord, 'createdAt' | 'updatedAt'>): BatchRecord {
    const created: BatchRecord = {
      ...record,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    batches.set(created.batchId, created);
    return created;
  },

  get(batchId: string): BatchRecord | undefined {
    return batches.get(batchId);
  },

  update(batchId: string, updater: (current: BatchRecord) => BatchRecord): BatchRecord | undefined {
    const current = batches.get(batchId);
    if (!current) return undefined;

    const next = {
      ...updater(current),
      updatedAt: nowIso()
    };

    batches.set(batchId, next);
    return next;
  },

  list(): BatchRecord[] {
    return Array.from(batches.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
};
