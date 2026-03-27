import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { logger } from './config/logger';
import { healthRouter } from './routes/health.routes';
import { batchRouter } from './routes/batch.routes';
import { jobRouter } from './routes/job.routes';
import { webhookRouter } from './routes/webhook.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(pinoHttp({ logger }));

  app.use(healthRouter);
  app.use(batchRouter);
  app.use(jobRouter);
  app.use(webhookRouter);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    logger.error({ err }, 'Unhandled error');
    res.status(500).json({ message: 'Erro interno no servidor.' });
  });

  return app;
}
