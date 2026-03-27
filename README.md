# Async Processing API

API em Node.js + TypeScript para processamento assíncrono em massa usando **BullMQ + Redis**.

## O que esse projeto demonstra

- Enfileiramento de payloads em lote
- Processamento assíncrono com concorrência configurável
- Retry automático com backoff
- Logs estruturados
- Webhook mock para testes locais
- Autenticação simples via API Key

## Stack

- Node.js
- Express
- TypeScript
- BullMQ
- Redis
- Zod
- Pino

## Como rodar

### 1) Suba o Redis

```bash
docker compose up -d
```

### 2) Instale as dependências

```bash
npm install
```

### 3) Configure o ambiente

```bash
cp .env.example .env
```

### 4) Rode a API

```bash
npm run dev
```

### 5) Rode o worker em outro terminal

```bash
npm run dev:worker
```

## Fluxo principal

1. Você envia um lote para `POST /api/batches`
2. A API cria um `batchId` e enfileira 1 job por item
3. O worker processa os jobs
4. Cada item tenta chamar um webhook
5. Se falhar, entra em retry automático
6. Você acompanha o progresso pelo endpoint de status do lote

## Autenticação

Envie o header:

```http
x-api-key: dev-secret-key
```

## Endpoints

### Health

```http
GET /health
```

### Criar lote

```http
POST /api/batches
```

Exemplo de body:

```json
{
  "webhookUrl": "http://localhost:3000/api/webhooks/mock-target",
  "items": [
    {
      "externalId": "lead-001",
      "recipient": {
        "name": "Kaio",
        "phone": "+5534999999999"
      },
      "payload": {
        "message": "Olá, seu agendamento foi criado!"
      }
    },
    {
      "externalId": "lead-002",
      "recipient": {
        "name": "Maria",
        "phone": "+5534988888888"
      },
      "payload": {
        "message": "Seu pagamento foi aprovado!"
      }
    }
  ]
}
```

### Consultar lote

```http
GET /api/batches/:batchId
```

### Consultar job

```http
GET /api/jobs/:jobId
```

### Webhook mock local

```http
POST /api/webhooks/mock-target
```

> Esse endpoint existe só para facilitar testes locais.

## Exemplo com curl

```bash
curl -X POST http://localhost:3000/api/batches \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-secret-key" \
  -d '{
    "items": [
      {
        "externalId": "lead-001",
        "recipient": { "name": "Kaio", "phone": "+5534999999999" },
        "payload": { "message": "Olá!" }
      }
    ]
  }'
```

## Ideias para evoluir

- Persistir batches em PostgreSQL
- Autenticação JWT
- Dashboard em Vue/React
- DLQ (dead-letter queue)
- Rate limiting por tenant
- Multi-tenant com quotas
