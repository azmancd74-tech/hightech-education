/* Pelayan statik ringkas untuk pratonton HIGHTECH EDUCATION.
   Jalankan:  node serve.mjs            → http://127.0.0.1:4173
              node serve.mjs 8080       → port lain
              HOST=0.0.0.0 node serve.mjs  → boleh diakses dari tablet dalam Wi-Fi yang sama
*/
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || process.argv[2] || 4173);
const HOST = process.env.HOST || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(requestUrl.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';

    const filePath = path.resolve(ROOT, `.${pathname}`);
    const relative = path.relative(ROOT, filePath);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Akses ditolak.');
      return;
    }

    let target = filePath;
    const info = await stat(target).catch(() => null);
    if (info?.isDirectory()) target = path.join(target, 'index.html');

    const data = await readFile(target);
    const ext = path.extname(target).toLowerCase();
    response.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(data);
  } catch {
    // Laluan tanpa sambungan fail → halaman utama (sokongan pautan dalaman).
    try {
      const html = await readFile(path.join(ROOT, 'index.html'));
      response.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache' });
      response.end(html);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Tidak dijumpai.');
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\nHIGHTECH EDUCATION berjalan di http://${HOST === '0.0.0.0' ? '127.0.0.1' : HOST}:${PORT}`);
  console.log(`Tekan Ctrl+C untuk menghentikan pelayan.\n`);
});
