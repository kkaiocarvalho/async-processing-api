import { Router } from 'express';

export const webhookRouter = Router();

webhookRouter.post('/api/webhooks/mock-target', (req, res) => {
  const shouldFail = typeof req.body?.payload?.forceFail === 'boolean' ? req.body.payload.forceFail : false;

  if (shouldFail) {
    res.status(500).json({
      received: true,
      simulatedFailure: true,
      reason: 'forceFail=true no payload'
    });
    return;
  }

  res.json({
    received: true,
    payload: req.body,
    processedAt: new Date().toISOString()
  });
});
