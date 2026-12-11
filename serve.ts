import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const portFlag = process.argv.indexOf('--port', 2);
const port = portFlag < 0 ? 8080 : Number(process.argv[portFlag + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Pass a valid port (an integer from 1 to 65535) with --port.');
}

const root = await realpath(resolve(dirname(await realpath(fileURLToPath(import.meta.url))), 'game'));
const mime = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/ogg; codecs=opus',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.flac': 'audio/flac'
}));

function contained(path: string) {
  const rel = relative(root, path);
  return rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return;
  }

  let file: string;
  let size: number;
  try {
    const pathname = decodeURIComponent((req.url ?? '').split('?')[0]);
    if (!pathname.startsWith('/') || pathname.includes('\\') || pathname.split('/').includes('..')) {
      throw new Error('Invalid path');
    }
    const candidate = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!contained(candidate)) throw new Error('Path outside root');
    file = await realpath(candidate);
    if (!contained(file)) throw new Error('Path outside root');
    const info = await stat(file);
    if (!info.isFile()) throw new Error('Path is not a file');
    size = info.size;
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Page not found');
    return;
  }

  res.writeHead(200, {
    'Content-Type': mime.get(extname(file).toLowerCase()) ?? 'application/octet-stream',
    'Content-Length': size
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const stream = createReadStream(file);
  stream.on('error', error => res.destroy(error));
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}).listen(port, () => {
  console.log(`OVERPRINT is running at http://localhost:${port}`);
});
