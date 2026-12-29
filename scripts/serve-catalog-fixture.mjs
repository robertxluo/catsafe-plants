// Serve only the public fixture rows to the local Next.js server.
import { createServer } from 'node:http';
import { rows } from './catalog-fixture.mjs';

createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Headers', 'apikey, authorization, x-client-info, accept-profile');
  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (request.method === 'OPTIONS') return response.writeHead(204).end();
  const table = request.url.match(/^\/rest\/v1\/(plants|citations|alternatives)(?:\?|$)/)?.[1];
  if (!table || request.method !== 'GET') return response.writeHead(404).end();
  console.log('Local catalog GET', table);
  response.writeHead(200, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(rows[table]));
}).listen(3148, '127.0.0.1');
