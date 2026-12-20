import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'config.json');
const port = Number(process.env.PORT || 4173);

function renderHtml(config) {
  const projectRows = [];
  for (let i = 0; i < config.projects.length; i += 2) {
    const pair = config.projects.slice(i, i + 2).map((p, off) => ({ p, idx: i + off + 1 }));
    projectRows.push(pair);
  }
  const linkRows = [];
  for (let i = 0; i < config.links.length; i += 4) {
    const row = config.links.slice(i, i + 4).map((l, off) => ({ l, idx: i + off + 1 }));
    linkRows.push(row);
  }

  return `<!doctype html>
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
      background: #7c3aed;
      border-color: #7c3aed;
      color: #ffffff;
    }
    .sep {
      width: 1px;
      height: 24px;
      background: rgba(128,128,128,0.3);
      margin: 0 4px;
    }
    .readme-wrap {
      max-width: 896px;
      margin: 28px auto 64px;
      padding: 24px;
      border: 1px solid rgba(128,128,128,0.25);
      border-radius: 10px;
      text-align: center;
    }
    .row {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin: 12px 0;
      flex-wrap: wrap;
    }
    .pair { width: 49%; min-width: 280px; }
    .pair img { width: 100%; height: auto; display: block; }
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
      <button id="btn-en" class="active" onclick="setLang('en')">EN</button>
      <button id="btn-tr" onclick="setLang('tr')">TR</button>
      <span class="sep"></span>
      <button id="btn-dark" class="active" onclick="setMode('dark')">Dark Mode</button>
      <button id="btn-light" onclick="setMode('light')">Light Mode</button>
    </div>
  </div>
  <main class="readme-wrap" id="preview"></main>
  <script>
    const PROJECT_ROWS = ${JSON.stringify(projectRows)};
    const LINK_ROWS = ${JSON.stringify(linkRows)};
    let mode = 'dark';
    let lang = 'en';
    function card(name, alt) {
      const prefix = lang === 'tr' ? '/profile/cards/tr/' : '/profile/cards/';
      return '<img src="' + prefix + name + '-' + mode + '.svg?t=' + Date.now() + '" alt="' + alt + '" />';
    }
    function render() {
      document.body.className = mode;
      document.getElementById('btn-en').className = lang === 'en' ? 'active' : '';
      document.getElementById('btn-tr').className = lang === 'tr' ? 'active' : '';
      document.getElementById('btn-dark').className = mode === 'dark' ? 'active' : '';
      document.getElementById('btn-light').className = mode === 'light' ? 'active' : '';
      const projectsHtml = PROJECT_ROWS.map((pair) =>
        '<div class="row">' +
          pair.map((item) => '<a class="pair" href="' + item.p.url + '" target="_blank">' + card('project-' + item.idx, item.p.name) + '</a>').join('') +
        '</div>'
      ).join('');
      const linksHtml = LINK_ROWS.map((row) =>
        '<div class="row">' +
          row.map((item) => '<a class="link-item" href="' + item.l.url + '" target="_blank">' + card('link-' + item.idx, item.l.label) + '</a>').join('') +
        '</div>'
      ).join('');

      document.getElementById('preview').innerHTML = [
        '<div class="full">' + card('header', 'Header') + '</div>',
        '<div class="full">' + card('about', 'About') + '</div>',
        '<div class="full">' + card('stack', 'Stack') + '</div>',
        '<div class="row">' +
          '<div class="pair">' + card('stats', 'Stats') + '</div>' +
          '<div class="pair">' + card('languages', 'Languages') + '</div>' +
        '</div>',
        '<div class="full">' + card('streak', 'Streak') + '</div>',
        '<div class="full">' + card('ecosystem', 'Ecosystem') + '</div>',
        '<div class="full">' + card('projects-heading', 'Projects') + '</div>',
        projectsHtml,
        linksHtml,
        '<div class="full">' + card('footer', 'Footer') + '</div>',
      ].join('');
    }
    function setMode(next) {
      mode = next;
      render();
    }
    function setLang(next) {
      lang = next;
      render();
    }
    render();
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/' || urlPath === '/index.html') {
    const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(renderHtml(config));
    return;
  }

  if (urlPath.startsWith('/profile/cards/') && urlPath.endsWith('.svg')) {
    const rel = urlPath.replace('/profile/cards/', '');
    const safeParts = rel.split('/').filter((p) => p && p !== '..' && p !== '.');
    const filePath = path.join(rootDir, 'profile', 'cards', ...safeParts);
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
