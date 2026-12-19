import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { avatarToGrid } from './lib/avatar.mjs';
import {
  renderAboutCard,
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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'config.json');
const dataPath = path.join(__dirname, 'data', 'github.json');
const cardsDir = path.join(__dirname, 'cards');
const readmePath = path.join(rootDir, 'README.md');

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

function pictureTag(cardName, alt, width) {
  return [
    `<picture>`,
    `  <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${cardName}-dark.svg" />`,
    `  <source media="(prefers-color-scheme: light)" srcset="./profile/cards/${cardName}-light.svg" />`,
    `  <img src="./profile/cards/${cardName}-dark.svg" alt="${alt}" width="${width}" />`,
    `</picture>`,
  ].join('\n');
}

function buildReadme(config) {
  const projectLinks = config.projects.slice(0, 4).map((p, idx) =>
    `<a href="${p.url}">\n${pictureTag(`project-${idx + 1}`, `${p.name} — ${p.description}`, '49%')}\n</a>`,
  );

  const linkButtons = config.links.slice(0, 4).map((l, idx) =>
    `<a href="${l.url}">\n${pictureTag(`link-${idx + 1}`, `${l.label} (${l.handle})`, '23%')}\n</a>`,
  );

  return `<div align="center">

${pictureTag('header', `${config.headerName} — ${config.role}`, '100%')}

<br />

${pictureTag('about', 'About — git log', '100%')}

<br />

${pictureTag('stack', 'Tech Stack', '100%')}

<br />

<p>
${pictureTag('stats', 'GitHub Stats', '49%')}
${pictureTag('languages', 'Top Languages', '49%')}
</p>

${pictureTag('streak', 'Contribution Streak', '100%')}

<br />

${pictureTag('projects-heading', 'Featured Projects', '100%')}

<p>
${projectLinks[0]}
${projectLinks[1]}
</p>

<p>
${projectLinks[2]}
${projectLinks[3]}
</p>

<p>
${linkButtons.join('\n')}
</p>

${pictureTag('footer', 'git push origin main — Everything up-to-date', '100%')}

</div>
`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(configPath, 'utf8'));

  let data;
  try {
    const raw = await fs.readFile(dataPath, 'utf8');
    data = { ...JSON.parse(raw), isSample: false };
  } catch {
    data = buildSampleData(config.username);
  }

  const avatarPath = path.resolve(rootDir, config.avatar || 'profile/avatar.jpg');
  const portraitGrid = await avatarToGrid(avatarPath, 40);

  const allTextSamples = [
    config.headerName,
    config.username,
    config.role,
    config.location,
    'Contribution-square profile • auto-updated daily via GitHub Actions Less More',
    'ABOUT // git log --graph --oneline HEAD -> main',
    ...config.about.flatMap((a) => [a.message, a.date]),
    'STACK // tools & technologies',
    ...config.stack.map((s) => s.name),
    'STATS // github activity Commits PRs Issues Stars Repos Sample data',
    'LANGUAGES // 100 squares (1% each) Other',
    ...data.languages.map((l) => l.name),
    'STREAK // 52-week contribution graph TOTAL CONTRIBUTIONS CURRENT STREAK LONGEST STREAK days Longest streak highlighted day by day Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec',
    'PROJECTS // featured builds',
    ...config.projects.flatMap((p) => [p.name, p.description, p.language, ...(p.tags || [])]),
    ...config.links.flatMap((l) => [l.label, l.handle]),
    '$ git push origin main Everything up-to-date rendered with Node.js SVG cards profile/config.json',
  ];

  await fs.mkdir(cardsDir, { recursive: true });

  const written = [];
  for (const mode of ['light', 'dark']) {
    const pal = getPalette(config.theme || 'red', mode);

    const cardSpecs = [
      {
        text: [config.headerName, config.username, config.role, config.location, 'Contribution-square profile • auto-updated daily via GitHub Actions Less More @'],
        build: (fontCss) => renderHeaderCard(config, portraitGrid, pal, fontCss),
      },
      {
        text: ['ABOUT // git log --graph --oneline HEAD -> mainabcdef0123456789', ...config.about.flatMap((a) => [a.message, a.date])],
        build: (fontCss) => renderAboutCard(config, pal, fontCss),
      },
      {
        text: ['STACK // tools & technologies', ...config.stack.map((s) => s.name)],
        build: (fontCss) => renderStackCard(config, pal, fontCss),
      },
      {
        text: ['STATS // github activity Commits PRs Issues Stars Repos Sample data,'],
        build: (fontCss) => renderStatsCard(config, data, pal, fontCss),
      },
      {
        text: ['LANGUAGES // 100 squares (1% each) Other Sample data%', ...data.languages.map((l) => l.name)],
        build: (fontCss) => renderLanguagesCard(config, data, pal, fontCss),
      },
      {
        text: [
          'STREAK // 52-week contribution graph TOTAL CONTRIBUTIONS CURRENT STREAK LONGEST STREAK days Longest streak highlighted day by day Less More Sample data No active streak Past 12 months Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec –,',
        ],
        build: (fontCss) => renderStreakCard(config, data, pal, fontCss),
      },
      {
        text: ['PROJECTS // featured builds'],
        build: (fontCss) => renderProjectsHeadingCard(pal, fontCss),
      },
      ...config.projects.slice(0, 4).map((project, idx) => ({
        text: [project.name, project.description, project.language, ...(project.tags || []), '…'],
        build: (fontCss) => renderProjectCard(project, idx, pal, fontCss),
      })),
      ...config.links.slice(0, 4).map((link, idx) => ({
        text: [link.label, link.handle],
        build: (fontCss) => renderLinkCard(link, idx, pal, fontCss),
      })),
      {
        text: ['$ git push origin main Everything up-to-date rendered with Node.js SVG cards profile/config.json @•', config.username],
        build: (fontCss) => renderFooterCard(config, pal, fontCss),
      },
    ];

    for (const spec of cardSpecs) {
      const fontCss = await buildEmbeddedFontCss(spec.text.length ? spec.text : allTextSamples);
      const { name, svg } = spec.build(fontCss);
      const fileName = `${name}-${mode}.svg`;
      assertValidSvg(fileName, svg);
      await fs.writeFile(path.join(cardsDir, fileName), svg, 'utf8');
      written.push(fileName);
    }
  }

  await fs.writeFile(readmePath, buildReadme(config), 'utf8');
  console.log(`Rendered ${written.length} SVG cards (${data.isSample ? 'sample data' : 'live GitHub data'}) and updated README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
