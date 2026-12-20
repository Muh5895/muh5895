import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { avatarToGrid } from './lib/avatar.mjs';
import {
  renderAboutCard,
  renderEcosystemCard,
  renderFooterCard,
  renderHeaderCard,
  renderLanguagesCard,
  renderLinkCard,
  renderProjectCard,
  renderProjectsHeadingCard,
  renderStackCard,
  renderStatsCard,
  renderStreakCard,
} from './lib/cards.mjs';
import { buildEmbeddedFontCss } from './lib/fonts.mjs';
import { getPalette } from './lib/palette.mjs';
import { buildSampleData } from './lib/sampleData.mjs';
import { escapeXml } from './lib/svgShell.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'config.json');
const dataPath = path.join(__dirname, 'data', 'github.json');
const cardsDir = path.join(__dirname, 'cards');

function assertValidSvg(fileName, svg) {
  if (!svg.startsWith('<?xml') || !svg.includes('<svg ') || !svg.trimEnd().endsWith('</svg>')) {
    throw new Error(`Invalid SVG envelope in ${fileName}`);
  }
  if (/<script[\s>]/i.test(svg)) {
    throw new Error(`Disallowed <script> tag found in ${fileName}`);
  }
  if (/https?:\/\//i.test(svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, ''))) {
    throw new Error(`Disallowed external URL found in ${fileName}`);
  }
}

function pictureTag(cardSubdir, cardName, alt, width) {
  const base = cardSubdir ? `./profile/cards/${cardSubdir}` : `./profile/cards`;
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${base}/${cardName}-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="${base}/${cardName}-light.svg" /><img src="${base}/${cardName}-dark.svg" alt="${escapeXml(alt)}" width="${width}" /></picture>`;
}

function chunk(arr, size) {
  const rows = [];
  for (let i = 0; i < arr.length; i += size) {
    rows.push(arr.slice(i, i + size));
  }
  return rows;
}

function resolveLocalizedConfig(rawConfig, locale) {
  if (locale === 'tr' && rawConfig.tr) {
    return { ...rawConfig, ...rawConfig.tr };
  }
  return rawConfig;
}

function buildReadme(config, locale) {
  const cardSubdir = locale === 'tr' ? 'tr' : '';
  const enColor = locale === 'en' ? '7C3AED' : '2D1E45';
  const trColor = locale === 'tr' ? '7C3AED' : '2D1E45';

  const projectRows = chunk(
    config.projects.map(
      (p, idx) =>
        `<a href="${p.url}">${pictureTag(cardSubdir, `project-${idx + 1}`, `${p.name} — ${p.description}`, '49%')}</a>`,
    ),
    2,
  )
    .map((pair) => `<p>\n${pair.join('')}\n</p>`)
    .join('\n\n');

  const linkRows = chunk(
    config.links.map(
      (l, idx) => `<a href="${l.url}">${pictureTag(cardSubdir, `link-${idx + 1}`, `${l.label} (${l.handle})`, '23%')}</a>`,
    ),
    4,
  )
    .map((row) => `<p>\n${row.join('')}\n</p>`)
    .join('\n\n');

  return `<div align="center">

<p align="right">
  <a href="https://github.com/Muh5895"><img src="https://img.shields.io/badge/EN-${enColor}?style=flat-square" alt="English" /></a><a href="https://github.com/Muh5895/muh5895/blob/main/README.tr.md"><img src="https://img.shields.io/badge/TR-${trColor}?style=flat-square" alt="Türkçe" /></a>
</p>

${pictureTag(cardSubdir, 'header', `${config.headerName} — ${config.role}`, '100%')}

<br />

${pictureTag(cardSubdir, 'about', 'About — git log', '100%')}

<br />

${pictureTag(cardSubdir, 'stack', 'Tech Stack', '100%')}

<br />

<p>
${pictureTag(cardSubdir, 'stats', 'GitHub Stats', '49%')}${pictureTag(cardSubdir, 'languages', 'Top Languages', '49%')}
</p>

${pictureTag(cardSubdir, 'streak', 'Contribution Streak', '100%')}

<br />

${pictureTag(cardSubdir, 'ecosystem', 'Ecosystem Architecture', '100%')}

<br />

${pictureTag(cardSubdir, 'projects-heading', 'Featured Projects', '100%')}

${projectRows}

${linkRows}

${pictureTag(cardSubdir, 'footer', 'git push origin main', '100%')}

</div>
`;
}

async function cleanSvgFiles(dir) {
  await fs.mkdir(dir, { recursive: true });
  const existing = await fs.readdir(dir);
  await Promise.all(
    existing
      .filter((f) => f.endsWith('.svg'))
      .map((f) => fs.unlink(path.join(dir, f))),
  );
}

async function renderLocale({ rawConfig, data, portraitGrid, locale, outDir, readmeFile }) {
  const config = resolveLocalizedConfig(rawConfig, locale);
  await cleanSvgFiles(outDir);

  const written = [];
  for (const mode of ['light', 'dark']) {
    const pal = getPalette(config.theme || 'purple', mode);

    const cardSpecs = [
      {
        text: [
          config.headerName,
          config.username,
          config.role,
          config.location,
          'Contribution-square profile • auto-updated daily via GitHub Actions Less More @ Katkı kareleriyle profil • GitHub Actions ile her gün güncellenir Az Çok',
        ],
        build: (fontCss) => renderHeaderCard(config, portraitGrid, pal, fontCss, locale),
      },
      {
        text: [
          'ABOUT HAKKIMDA // git log --graph --oneline HEAD -> mainabcdef0123456789',
          ...config.about.flatMap((a) => [a.message, a.date]),
        ],
        build: (fontCss) => renderAboutCard(config, pal, fontCss, locale),
      },
      {
        text: ['STACK TEKNOLOJİ YIĞINI // tools & technologies araç ve teknoloji', ...config.stack.map((s) => s.name)],
        build: (fontCss) => renderStackCard(config, pal, fontCss, locale),
      },
      {
        text: ['STATS İSTATİSTİKLER // github activity aktivitesi Commits PRs Issues Stars Repos Commit Sorun Yıldız Repo Sample data Örnek veri,'],
        build: (fontCss) => renderStatsCard(config, data, pal, fontCss, locale),
      },
      {
        text: ['LANGUAGES DİLLER // 100 squares (1% each) kare (her biri %1) Other Diğer Sample data Örnek veri%', ...data.languages.map((l) => l.name)],
        build: (fontCss) => renderLanguagesCard(config, data, pal, fontCss, locale),
      },
      {
        text: [
          'STREAK SERİ // 52-week contribution graph 52 haftalık katkı grafiği TOTAL CONTRIBUTIONS TOPLAM KATKI CURRENT STREAK MEVCUT SERİ LONGEST STREAK EN UZUN SERİ days day gün Longest streak highlighted day by day En uzun seri günleri Less More Az Çok Sample data Örnek veri No active streak Aktif seri yok Past 12 months Son 12 ay Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara –,',
        ],
        build: (fontCss) => renderStreakCard(config, data, pal, fontCss, locale),
      },
      {
        text: [
          'ECOSYSTEM EKOSİSTEM // multi-platform architecture çoklu platform mimarisi (Web • Android • Windows Desktop Masaüstü)',
          ...(config.ecosystem || []).flatMap((e) => [e.platform, e.products, e.stack]),
        ],
        build: (fontCss) => renderEcosystemCard(config, pal, fontCss, locale),
      },
      {
        text: ['PROJECTS PROJELER // featured builds öne çıkan çalışmalar'],
        build: (fontCss) => renderProjectsHeadingCard(pal, fontCss, locale),
      },
      ...config.projects.map((project, idx) => ({
        text: [project.name, project.description, project.language, ...(project.tags || []), '…'],
        build: (fontCss) => renderProjectCard(project, idx, pal, fontCss),
      })),
      ...config.links.map((link, idx) => ({
        text: [link.label, link.handle],
        build: (fontCss) => renderLinkCard(link, idx, pal, fontCss),
      })),
      {
        text: [
          '$ git push origin main Everything up-to-date Her şey güncel rendered with Node.js SVG cards Node.js SVG kartları ile üretildi profile/config.json @•',
          config.username,
        ],
        build: (fontCss) => renderFooterCard(config, pal, fontCss, locale),
      },
    ];

    for (const spec of cardSpecs) {
      const fontCss = await buildEmbeddedFontCss(spec.text);
      const { name, svg } = spec.build(fontCss);
      const fileName = `${name}-${mode}.svg`;
      assertValidSvg(`${locale}/${fileName}`, svg);
      await fs.writeFile(path.join(outDir, fileName), svg, 'utf8');
      written.push(fileName);
    }
  }

  await fs.writeFile(readmeFile, buildReadme(config, locale), 'utf8');
  return written.length;
}

async function main() {
  const rawConfig = JSON.parse(await fs.readFile(configPath, 'utf8'));

  let data;
  try {
    const raw = await fs.readFile(dataPath, 'utf8');
    data = { ...JSON.parse(raw), isSample: false };
  } catch {
    data = buildSampleData(rawConfig.username);
  }

  const avatarPath = path.resolve(rootDir, rawConfig.avatar || 'profile/avatar.jpg');
  const portraitGrid = await avatarToGrid(avatarPath, 40);

  const enCount = await renderLocale({
    rawConfig,
    data,
    portraitGrid,
    locale: 'en',
    outDir: cardsDir,
    readmeFile: path.join(rootDir, 'README.md'),
  });

  const trCount = await renderLocale({
    rawConfig,
    data,
    portraitGrid,
    locale: 'tr',
    outDir: path.join(cardsDir, 'tr'),
    readmeFile: path.join(rootDir, 'README.tr.md'),
  });

  console.log(
    `Rendered ${enCount} EN + ${trCount} TR SVG cards (${data.isSample ? 'sample data' : 'live GitHub data'}) and updated README.md & README.tr.md.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
