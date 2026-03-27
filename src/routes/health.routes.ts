import { Router } from 'express';
import { redis } from '../config/redis';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res) => {
  const pong = await redis.ping();

  res.json({
    status: 'ok',
    redis: pong,
    timestamp: new Date().toISOString()
  });
});
