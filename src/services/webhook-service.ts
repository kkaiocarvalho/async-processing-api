import { BatchItemInput, WebhookDeliveryResult } from '../types/batch';

export async function deliverToWebhook(webhookUrl: string, item: BatchItemInput): Promise<WebhookDeliveryResult> {
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      sentAt: new Date().toISOString(),
      externalId: item.externalId,
      recipient: item.recipient,
      payload: item.payload
    })
  });

  let body: unknown;

  try {
    body = await response.json();
  } catch {
    body = await response.text();
  }

  return {
    success: response.ok,
    statusCode: response.status,
    body
  };
}
