import { Router } from 'express';
import { z } from 'zod';
import { requireApiKey } from '../middleware/api-key';
import { createBatch } from '../services/batch-service';
import { batchStore } from '../services/batch-store';

const recipientSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(8),
  email: z.string().email().optional()
});

const itemSchema = z.object({
  externalId: z.string().min(1),
  recipient: recipientSchema,
  payload: z.record(z.any())
});

const createBatchSchema = z.object({
  webhookUrl: z.string().url().optional(),
  items: z.array(itemSchema).min(1)
});

export const batchRouter = Router();

batchRouter.use(requireApiKey);

batchRouter.post('/api/batches', async (req, res) => {
  const parsed = createBatchSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      message: 'Payload inválido.',
      issues: parsed.error.flatten()
    });
    return;
  }

  const result = await createBatch(parsed.data);

  res.status(202).json({
    message: 'Lote recebido e enfileirado com sucesso.',
    ...result
  });
});

batchRouter.get('/api/batches', (_req, res) => {
  res.json({ items: batchStore.list() });
});

batchRouter.get('/api/batches/:batchId', (req, res) => {
  const batch = batchStore.get(req.params.batchId);

  if (!batch) {
    res.status(404).json({ message: 'Lote não encontrado.' });
    return;
  }

  res.json(batch);
});
