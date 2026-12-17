/* Minimal static server with SPA fallback so deep links like /timetable work. */
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = Number(process.argv[2] || process.env.PORT || 8081);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json'
};

function send(res, file) {
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    const isHtml = path.extname(file).toLowerCase() === '.html';
    res.writeHead(200, {
      'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
      // HTML always revalidates so edits show up; CSS/JS reuse the ?v= cache.
      'Cache-Control': isHtml ? 'no-store' : 'public, max-age=3600'
    });
    res.end(buf);
  });
}

http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = path.join(root, urlPath === '/' ? 'index.html' : urlPath);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(file, (err, stat) => {
    if (!err && stat.isFile()) return send(res, file);
    // Role folders resolve to their own index page.
    if (!err && stat.isDirectory()) {
      const indexFile = path.join(file, 'index.html');
      if (fs.existsSync(indexFile)) return send(res, indexFile);
    }
    // Unknown extensionless path is an app route: let index.html handle it.
    if (!path.extname(file)) return send(res, path.join(root, 'index.html'));
    res.writeHead(404); res.end('Not found');
  });
}).listen(port, '127.0.0.1', () => console.log(`Orbit running at http://127.0.0.1:${port}`));
