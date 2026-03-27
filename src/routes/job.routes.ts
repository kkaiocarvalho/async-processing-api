import { Router } from 'express';
import { Job } from 'bullmq';
import { batchQueue } from '../queues/batch-queue';
import { requireApiKey } from '../middleware/api-key';

export const jobRouter = Router();

jobRouter.use(requireApiKey);

jobRouter.get('/api/jobs/:jobId', async (req, res) => {
  const job = await Job.fromId(batchQueue, req.params.jobId);

  if (!job) {
    res.status(404).json({ message: 'Job não encontrado.' });
    return;
  }

  const state = await job.getState();
  const logs = await job.getLogs();

  res.json({
    id: job.id,
    name: job.name,
    state,
    attemptsMade: job.attemptsMade,
    data: job.data,
    failedReason: job.failedReason,
    returnValue: job.returnvalue,
    logs: logs.logs
  });
});
