const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = 8099;
const TYPES = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.ico': 'image/x-icon', '.json': 'application/json'
};

function send(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}

http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }

  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isFile()) return send(res, filePath);
    // Clean URL: try as directory index, then with .html appended
    const idx = path.join(filePath, 'index.html');
    fs.stat(idx, (e2, s2) => {
      if (!e2 && s2.isFile()) return send(res, idx);
      const html = filePath.replace(/\/$/, '') + '.html';
      fs.stat(html, (e3, s3) => {
        if (!e3 && s3.isFile()) return send(res, html);
        res.writeHead(404); res.end('Not found: ' + urlPath);
      });
    });
  });
}).listen(PORT, () => console.log('Serving bridge-mirror on http://localhost:' + PORT));
