// Serves dist/ like the VPS nginx: exact files, folder index.html, dist/404.html with a real
// 404 status, and the same Content-Security-Policy header as production (read from
// deploy/nginx.conf.template), so local browser tests catch CSP breakage.
// `vite preview` instead falls back to the home page for every path, which hides prerender problems.
import { createReadStream, readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';
import site from '../config/site.json' with { type: 'json' };

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const port = Number(process.env.PORT ?? site.dev.servePort);
const nginx = readFileSync(path.join(root, 'deploy', 'nginx.conf.template'), 'utf8');
const csp = nginx.match(/Content-Security-Policy "([^"]+)"/)?.[1];
if (!csp) throw new Error('No Content-Security-Policy found in deploy/nginx.conf.template');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const isFile = async (file) => (await stat(file).catch(() => null))?.isFile() ?? false;

const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method ?? '')) {
    response.writeHead(405).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const target = path.join(dist, pathname);
  const rel = path.relative(dist, target);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    response.writeHead(400).end();
    return;
  }
  let file = null;
  for (const candidate of [target, path.join(target, 'index.html')]) {
    if (await isFile(candidate)) {
      file = candidate;
      break;
    }
  }
  const status = file ? 200 : 404;
  file ??= path.join(dist, '404.html');
  const type = types[path.extname(file)] ?? 'application/octet-stream';
  const compress = /text|javascript|json|svg/.test(type) && /gzip/.test(String(request.headers['accept-encoding'] ?? ''));
  response.writeHead(status, {
    'Content-Type': type,
    'Content-Security-Policy': csp,
    'X-Robots-Tag': 'noindex, nofollow',
    ...(compress ? { 'Content-Encoding': 'gzip' } : {}),
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  const stream = createReadStream(file);
  (compress ? stream.pipe(createGzip()) : stream).pipe(response);
});

server.listen(port, '127.0.0.1', () => {
  const address = server.address();
  console.log(`serving dist/ on http://127.0.0.1:${typeof address === 'object' && address ? address.port : port}`);
});
