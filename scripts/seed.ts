const payload = {
  items: [
    {
      externalId: 'lead-001',
      recipient: {
        name: 'Kaio',
        phone: '+5534999999999',
        email: 'kaio@example.com'
      },
      payload: {
        message: 'Olá, Kaio! Seu agendamento foi criado.'
      }
    },
    {
      externalId: 'lead-002',
      recipient: {
        name: 'Maria',
        phone: '+5534988888888'
      },
      payload: {
        message: 'Teste de retry',
        forceFail: true
      }
    }
  ]
};

async function run() {
  const response = await fetch('http://localhost:3000/api/batches', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': 'dev-secret-key'
    },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  console.log(JSON.stringify(result, null, 2));
}

run().catch(console.error);
