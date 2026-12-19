import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 4173);

const HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Muh5895 — GitHub Profile README Preview</title>
  <style>
    :root { color-scheme: dark light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      background: #0d1117;
      color: #f0f6fc;
      transition: background 0.2s ease, color 0.2s ease;
    }
    body.light {
      background: #ffffff;
      color: #1f2328;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 24px;
      border-bottom: 1px solid rgba(128,128,128,0.22);
      background: inherit;
      backdrop-filter: blur(8px);
    }
    .controls { display: flex; gap: 10px; align-items: center; }
    button {
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid rgba(128,128,128,0.35);
      background: transparent;
      color: inherit;
      cursor: pointer;
      font-weight: 600;
    }
    button.active {
      background: #e1141a;
      border-color: #e1141a;
      color: #ffffff;
    }
    .readme-wrap {
      max-width: 896px;
      margin: 28px auto 64px;
      padding: 24px;
      border: 1px solid rgba(128,128,128,0.25);
      border-radius: 10px;
      text-align: center;
    }
    .readme-wrap img { display: inline-block; vertical-align: top; }
    .stack > img, .stack > a { margin-bottom: 12px; }
    .row {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin: 12px 0;
      flex-wrap: wrap;
    }
    .pair { width: 49%; min-width: 280px; }
    .pair img { width: 100%; }
    .link-item { width: 23.5%; min-width: 150px; }
    .link-item img { width: 100%; height: auto; display: block; }
    .full { width: 100%; margin: 10px 0; }
    .full img { width: 100%; height: auto; display: block; }
  </style>
</head>
<body class="dark">
  <div class="topbar">
    <strong>GitHub Profile README Preview (896px width)</strong>
    <div class="controls">
      <button id="btn-dark" class="active" onclick="setMode('dark')">Dark Mode</button>
      <button id="btn-light" onclick="setMode('light')">Light Mode</button>
    </div>
  </div>
  <main class="readme-wrap" id="preview"></main>
  <script>
    let mode = 'dark';
    function card(name, alt) {
      return '<img src="/profile/cards/' + name + '-' + mode + '.svg" alt="' + alt + '" />';
    }
    function render() {
      document.body.className = mode;
      document.getElementById('btn-dark').className = mode === 'dark' ? 'active' : '';
      document.getElementById('btn-light').className = mode === 'light' ? 'active' : '';
      document.getElementById('preview').innerHTML = [
        '<div class="full">' + card('header', 'Header') + '</div>',
        '<div class="full">' + card('about', 'About') + '</div>',
        '<div class="full">' + card('stack', 'Stack') + '</div>',
        '<div class="row">' +
          '<div class="pair">' + card('stats', 'Stats') + '</div>' +
          '<div class="pair">' + card('languages', 'Languages') + '</div>' +
        '</div>',
        '<div class="full">' + card('streak', 'Streak') + '</div>',
        '<div class="full">' + card('projects-heading', 'Projects') + '</div>',
        '<div class="row">' +
          '<a class="pair" href="https://account.funteknoloji.com" target="_blank">' + card('project-1', 'FunID') + '</a>' +
          '<a class="pair" href="https://quakesafe.funteknoloji.com" target="_blank">' + card('project-2', 'QuakeSafe') + '</a>' +
        '</div>',
        '<div class="row">' +
          '<a class="pair" href="https://api.funteknoloji.com" target="_blank">' + card('project-3', 'FunApi') + '</a>' +
          '<a class="pair" href="https://funteknoloji.com/nexy" target="_blank">' + card('project-4', 'Nexy') + '</a>' +
        '</div>',
        '<div class="row">' +
          '<a class="link-item" href="https://muhammederbay.funteknoloji.com/" target="_blank">' + card('link-1', 'Website') + '</a>' +
          '<a class="link-item" href="https://github.com/Muh5895" target="_blank">' + card('link-2', 'GitHub') + '</a>' +
          '<a class="link-item" href="https://www.linkedin.com/in/muh-erbay" target="_blank">' + card('link-3', 'LinkedIn') + '</a>' +
          '<a class="link-item" href="mailto:muhammed@funteknoloji.com">' + card('link-4', 'Email') + '</a>' +
        '</div>',
        '<div class="full">' + card('footer', 'Footer') + '</div>',
      ].join('');
    }
    function setMode(next) {
      mode = next;
      render();
    }
    render();
  </script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/' || urlPath === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
    return;
  }

  if (urlPath.startsWith('/profile/cards/') && urlPath.endsWith('.svg')) {
    const safeName = path.basename(urlPath);
    const filePath = path.join(rootDir, 'profile', 'cards', safeName);
    try {
      const svg = await fs.readFile(filePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(svg);
      return;
    } catch {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Preview server running at http://127.0.0.1:${port}`);
});
