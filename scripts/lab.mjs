#!/usr/bin/env node
// Lab controls for InvoiceLab: reload the seed data and switch planted defects on or off.
//   npm run lab -- status
//   npm run lab -- reset
//   npm run lab -- on TOTAL_ROUNDING TENANT_LEAK
//   npm run lab -- off
const base = process.env.BASE_URL ?? 'http://localhost:4200';
const [command = 'status', ...ids] = process.argv.slice(2);

async function call(method, path, body) {
  const response = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`${method} ${path} answered ${response.status}: ${await response.text()}`);
  }
  return response.json();
}

function print(defects) {
  for (const d of defects) {
    console.log(`${d.active ? '[ON] ' : '[off]'} ${d.id.padEnd(20)} ${d.layer.padEnd(4)} ${d.description}`);
  }
}

try {
  if (command === 'status') {
    print(await call('GET', '/api/_lab/defects'));
  } else if (command === 'reset') {
    print(await call('POST', '/api/_lab/reset'));
    console.log('Seed data reloaded.');
  } else if (command === 'on') {
    const current = (await call('GET', '/api/_lab/defects')).filter((d) => d.active).map((d) => d.id);
    print(
      await call('PUT', '/api/_lab/defects', {
        active: [...new Set([...current, ...ids.map((i) => i.toUpperCase())])],
      }),
    );
  } else if (command === 'off') {
    print(await call('PUT', '/api/_lab/defects', { active: [] }));
  } else {
    console.error('Usage: npm run lab -- status | reset | on <DEFECT...> | off');
    process.exit(2);
  }
} catch (error) {
  console.error(`Could not reach InvoiceLab at ${base}. Is it running? ${error.message}`);
  process.exit(1);
}
