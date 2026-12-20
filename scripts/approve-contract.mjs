// Saves the OpenAPI document that the running API publishes as the approved contract.
// Run it only after you reviewed a deliberate change of the API:  npm run contract:approve
import { mkdirSync, writeFileSync } from 'node:fs';

const baseUrl = process.env.BASE_URL ?? 'http://localhost:4200';
const response = await fetch(`${baseUrl}/v3/api-docs`);
if (!response.ok) {
  console.error(
    `Cannot read ${baseUrl}/v3/api-docs (${response.status}). Is InvoiceLab running? npm run app:up`,
  );
  process.exit(1);
}
const document = await response.json();
// Only the parts that consumers depend on. The server URL differs between environments.
const approved = {
  openapi: document.openapi,
  paths: document.paths,
  components: { schemas: document.components.schemas },
};
mkdirSync('contract', { recursive: true });
writeFileSync('contract/openapi.approved.json', JSON.stringify(approved, null, 2) + '\n');
console.log(
  `Approved contract saved: ${Object.keys(approved.paths).length} paths, ${Object.keys(approved.components.schemas).length} schemas.`,
);
