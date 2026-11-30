/* ---------------------------------------------------------
   Mochi's Little Day — 本地静态服务器
   - 支持视频 Range 请求（返回 206 Partial Content）
   - 只服务 web/ 目录，阻止路径穿越
   --------------------------------------------------------- */
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const START_PORT = Number(process.env.PORT || 5173);
const HOST = process.env.HOST || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function notFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404 Not Found');
}

function resolveFile(pathname) {
  let p = decodeURIComponent(pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = normalize(join(ROOT, p));
  if (file !== ROOT && !file.startsWith(ROOT + sep)) return null;
  try {
    const stat = statSync(file);
    if (stat.isDirectory()) return resolveFile(p + '/index.html');
    return { file, stat };
  } catch {
    return null;
  }
}

function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (!m) return null;
  let start = m[1] === '' ? null : Number(m[1]);
  let end = m[2] === '' ? null : Number(m[2]);

  if (start === null && end === null) return null;
  if (start === null) {            // bytes=-N  → 末尾 N 字节
    const len = end;
    start = Math.max(0, size - len);
    end = size - 1;
  } else if (end === null) {       // bytes=N-  → 从 N 到结尾
    end = size - 1;
  }

  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= size) return null;
  end = Math.min(end, size - 1);
  return { start, end };
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  const url = new URL(req.url, 'http://localhost');
  const hit = resolveFile(url.pathname);
  if (!hit) {
    console.log(`404 ${req.url}`);
    return notFound(res);
  }

  const { file, stat } = hit;
  const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
  const isMedia = type.startsWith('video/') || type.startsWith('image/');
  const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  const baseHeaders = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Last-Modified': stat.mtime.toUTCString(),
    'ETag': etag,
    'Cache-Control': isMedia ? 'public, max-age=86400' : 'no-cache',
    'Access-Control-Allow-Origin': '*'
  };

  if (!req.headers.range && req.headers['if-none-match'] === etag) {
    res.writeHead(304, baseHeaders);
    return res.end();
  }

  const range = req.headers.range;
  if (range) {
    const r = parseRange(range, stat.size);
    if (!r) {
      res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${stat.size}` });
      return res.end();
    }
    const len = r.end - r.start + 1;
    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${r.start}-${r.end}/${stat.size}`,
      'Content-Length': len
    });
    console.log(`206 ${url.pathname} ${r.start}-${r.end}/${stat.size}`);
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file, { start: r.start, end: r.end });
    stream.on('error', () => res.destroy());
    return stream.pipe(res);
  }

  res.writeHead(200, { ...baseHeaders, 'Content-Length': stat.size });
  console.log(`200 ${url.pathname}`);
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file);
  stream.on('error', () => res.destroy());
  stream.pipe(res);
});

function listen(port, attempt = 0) {
  server.listen(port, HOST, () => {
    console.log('');
    console.log("  Mochi's Little Day  已启动");
    console.log(`  →  http://${HOST}:${port}`);
    console.log(`  根目录：${ROOT}`);
    console.log('');
  });
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    const next = START_PORT + 1;
    console.warn(`端口 ${START_PORT} 被占用，尝试 ${next} ...`);
    setTimeout(() => listen(next), 60);
  } else {
    console.error(err);
    process.exit(1);
  }
});

listen(START_PORT);
