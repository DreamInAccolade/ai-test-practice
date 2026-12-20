#!/usr/bin/env node
// Serves the built Angular app and forwards /api, /v3/api-docs and /swagger-ui to the API.
// Used by the GitLab pipeline, where the app runs without Docker Compose and nginx.
// Usage: node ci/serve.mjs <folder> <port> <api base url>
import { createReadStream, existsSync, statSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const [folder = 'app/frontend/dist/frontend/browser', port = '4200', api = 'http://localhost:8080'] =
  process.argv.slice(2);
const root = path.resolve(folder);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

http
  .createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (/^\/(api|v3\/api-docs|swagger-ui)/.test(url.pathname)) {
      const upstream = http.request(
        api + request.url,
        { method: request.method, headers: request.headers },
        (answer) => {
          response.writeHead(answer.statusCode ?? 502, answer.headers);
          answer.pipe(response);
        },
      );
      upstream.on('error', () => response.writeHead(502).end('API not reachable'));
      request.pipe(upstream);
      return;
    }
    let file = path.join(root, path.normalize(url.pathname));
    // Unknown paths are Angular routes: answer with the single page app.
    if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory())
      file = path.join(root, 'index.html');
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  })
  .listen(Number(port), () => console.log(`InvoiceLab front end on http://localhost:${port}, API at ${api}`));
