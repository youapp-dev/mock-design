const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { timelinePlane } = require('./timeline-plane.cjs');

const root = path.resolve(__dirname, '..');
const host = '127.0.0.1';
const port = 8080;
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
};

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const url = new URL(request.url, `http://${host}:${port}`);
    const pathname = decodeURIComponent(url.pathname);
    if (request.method === 'GET' && pathname === '/timeline/api/plane') {
      await timelinePlane(response);
      return;
    }
    const segments = pathname.split('/').filter(Boolean);
    if (segments.some(segment => segment.startsWith('.') || /[\\:\x00]/.test(segment))) {
      response.writeHead(404).end();
      return;
    }

    let file = path.join(root, ...segments);
    if ((await fs.stat(file)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        response.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
        return;
      }
      file = path.join(file, 'index.html');
    }

    const contents = await fs.readFile(file);
    response.writeHead(200, {
      'Content-Type': contentTypes[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': contents.length,
    });
    response.end(request.method === 'HEAD' ? undefined : contents);
  } catch (error) {
    const status = error instanceof URIError ? 400 : 404;
    response.writeHead(status).end();
  }
});

server.on('error', error => {
  console.error(`Could not start mock-design preview at http://${host}:${port}: ${error.message}`);
  process.exitCode = 1;
});

console.log('Starting mock-design preview server');
server.listen(port, host, () => {
  console.log(`Serving HTTP on ${host} port ${port}`);
});
