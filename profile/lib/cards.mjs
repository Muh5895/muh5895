import { mapShadeIndex } from './avatar.mjs';
import { renderIconSvg } from './icons.mjs';
import { buildNamePixelGrid } from './pixelFont.mjs';
import { escapeXml, formatShortDate, renderSampleBadge, shortHash, wrapSvg, wrapText } from './svgShell.mjs';

const UI = {
  en: {
    headerSub: 'Contribution-square profile • auto-updated daily via GitHub Actions',
    less: 'Less',
    more: 'More',
    aboutTitle: 'ABOUT // git log --graph --oneline',
    stackTitle: (n) => `STACK // ${n} tools & technologies`,
    statsTitle: 'STATS // github activity',
    statsLabels: ['Commits', 'PRs', 'Issues', 'Stars', 'Repos'],
    sampleData: 'Sample data',
    langTitle: 'LANGUAGES // 100 squares (1% each)',
    otherLang: 'Other',
    streakTitle: 'STREAK // 52-week contribution graph',
    totalContrib: 'TOTAL CONTRIBUTIONS',
    pastYear: 'Past 12 months',
    currentStreak: 'CURRENT STREAK',
    noActiveStreak: 'No active streak',
    longestStreak: 'LONGEST STREAK',
    day: 'day',
    days: 'days',
    longestLegend: 'Longest streak days',
    ecosystemTitle: 'ECOSYSTEM // multi-platform architecture (Web • Android • Windows Desktop)',
    projectsHeading: 'PROJECTS // featured builds',
    footerStatus: 'Everything up-to-date',
    footerSub: 'rendered with Node.js SVG cards',
  },
  tr: {
    headerSub: 'Katkı kareleriyle profil • GitHub Actions ile her gün güncellenir',
    less: 'Az',
    more: 'Çok',
    aboutTitle: 'HAKKIMDA // git log --graph --oneline',
    stackTitle: (n) => `TEKNOLOJİ YIĞINI // ${n} araç ve teknoloji`,
    statsTitle: 'İSTATİSTİKLER // github aktivitesi',
    statsLabels: ['Commit', 'PR', 'Sorun', 'Yıldız', 'Repo'],
    sampleData: 'Örnek veri',
    langTitle: 'DİLLER // 100 kare (her biri %1)',
    otherLang: 'Diğer',
    streakTitle: 'SERİ // 52 haftalık katkı grafiği',
    totalContrib: 'TOPLAM KATKI',
    pastYear: 'Son 12 ay',
    currentStreak: 'MEVCUT SERİ',
    noActiveStreak: 'Aktif seri yok',
    longestStreak: 'EN UZUN SERİ',
    day: 'gün',
    days: 'gün',
    longestLegend: 'En uzun seri günleri',
    ecosystemTitle: 'EKOSİSTEM // çoklu platform mimarisi (Web • Android • Windows Masaüstü)',
    projectsHeading: 'PROJELER // öne çıkan çalışmalar',
    footerStatus: 'Her şey güncel',
    footerSub: 'Node.js SVG kartları ile üretildi',
  },
};

function ui(locale) {
  return UI[locale] || UI.en;
}

function seededUnit(n) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function computeStreaks(days) {
  let longest = { length: 0, start: null, end: null, dates: new Set() };
  let run = { length: 0, start: null, end: null, dates: [] };

  for (const day of days) {
    if ((day.contributionCount || 0) > 0) {
      if (run.length === 0) run.start = day.date;
      run.end = day.date;
      run.length += 1;
      run.dates.push(day.date);
      if (run.length >= longest.length) {
        longest = {
          length: run.length,
          start: run.start,
          end: run.end,
          dates: new Set(run.dates),
        };
      }
    } else {
      run = { length: 0, start: null, end: null, dates: [] };
    }
  }

  let current = { length: 0, start: null, end: null };
  let idx = days.length - 1;
  if (idx >= 0 && (days[idx].contributionCount || 0) === 0) {
    idx -= 1;
  }
  while (idx >= 0 && (days[idx].contributionCount || 0) > 0) {
    if (current.length === 0) current.end = days[idx].date;
    current.start = days[idx].date;
    current.length += 1;
    idx -= 1;
  }

  return { longest, current };
}

function allocateHundredSquares(languages, otherLabel = 'Other') {
  if (!languages.length) {
    return [{ name: 'TypeScript', pct: 100 }];
  }
  const total = languages.reduce((s, l) => s + l.size, 0) || 1;
  const top = languages.slice(0, 5);
  const restSize = languages.slice(5).reduce((s, l) => s + l.size, 0);
  const items = restSize > 0 ? [...top, { name: otherLabel, size: restSize }] : top;

  const raw = items.map((item) => {
    const exact = (item.size / total) * 100;
    return { name: item.name, floor: Math.floor(exact), frac: exact - Math.floor(exact) };
  });

  let remaining = 100 - raw.reduce((s, r) => s + r.floor, 0);
  const byFrac = [...raw].sort((a, b) => b.frac - a.frac);
  for (let i = 0; i < byFrac.length && remaining > 0; i += 1) {
    byFrac[i].floor += 1;
    remaining -= 1;
  }

  return raw.filter((r) => r.floor > 0).map((r) => ({ name: r.name, pct: r.floor }));
}

export function renderHeaderCard(config, portraitGrid, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 1280;
  const height = 420;

  const pCells = [];
  const pStartX = 46;
  const pStartY = 50;
  const pPitch = 8;
  const pSize = 6.5;

  for (let r = 0; r < portraitGrid.length; r += 1) {
    for (let c = 0; c < portraitGrid[r].length; c += 1) {
      const shadeIdx = mapShadeIndex(portraitGrid[r][c], pal.mode);
      const x = pStartX + c * pPitch;
      const y = pStartY + r * pPitch;
      if (shadeIdx < 0) {
        pCells.push(
          `<rect x="${x}" y="${y}" width="${pSize}" height="${pSize}" rx="1.6" fill="${pal.squares[0]}" opacity="0.45" />`,
        );
      } else {
        const delay = ((r + c) * 0.017).toFixed(3);
        pCells.push(
          `<rect class="pop" style="--d:${delay}s" x="${x}" y="${y}" width="${pSize}" height="${pSize}" rx="1.6" fill="${pal.portraitShades[shadeIdx]}" />`,
        );
      }
    }
  }

  const { rows, cols, grid } = buildNamePixelGrid(config.headerName, 2, 2);
  const nStartX = 408;
  const nStartY = 48;
  const nPitch = 16;
  const nSize = 13;
  const nameBgCells = [];
  const nameRandCells = [];
  const nameLitCells = [];
  const nameSweepCells = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x = nStartX + c * nPitch;
      const y = nStartY + r * nPitch;
      const rndLevel = 1 + Math.floor(seededUnit(r * 97 + c * 31) * 3);
      nameBgCells.push(
        `<rect x="${x}" y="${y}" width="${nSize}" height="${nSize}" rx="3" fill="${pal.squares[0]}" />`,
      );
      const randDelay = (seededUnit(r * 53 + c * 17) * 0.35).toFixed(3);
      nameRandCells.push(
        `<rect class="randSq" style="--d:${randDelay}s" x="${x}" y="${y}" width="${nSize}" height="${nSize}" rx="3" fill="${pal.squares[rndLevel]}" />`,
      );
      if (grid[r][c]) {
        const colDelay = (0.55 + c * 0.024).toFixed(3);
        const sweepDelay = (1.65 + (c + r * 0.5) * 0.018).toFixed(3);
        const litFill = pal.mode === 'dark' ? pal.squares[4] : pal.squares[3];
        nameLitCells.push(
          `<rect class="litSq" style="--d:${colDelay}s" x="${x}" y="${y}" width="${nSize}" height="${nSize}" rx="3" fill="${litFill}" />`,
        );
        nameSweepCells.push(
          `<rect class="sweepSq" style="--d:${sweepDelay}s" x="${x}" y="${y}" width="${nSize}" height="${nSize}" rx="3" fill="${pal.sweep}" />`,
        );
      }
    }
  }

  const extraCss = `
    .randSq {
      opacity: 0.14;
      animation: randFade 13s ease-in-out var(--d, 0s) infinite both;
    }
    .litSq {
      transform-box: fill-box;
      transform-origin: center;
      animation: litCycle 13s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0s) infinite both;
    }
    .sweepSq {
      animation: sweepCycle 13s ease-in-out var(--d, 0s) infinite both;
      opacity: 0;
    }
    @keyframes randFade {
      0%, 2% { opacity: 0.78; }
      10%, 82% { opacity: 0.14; }
      88%, 100% { opacity: 0.78; }
    }
    @keyframes litCycle {
      0%, 4% { opacity: 0; transform: scale(0.3); }
      8% { opacity: 1; transform: scale(1.08); }
      11%, 82% { opacity: 1; transform: scale(1); }
      88%, 100% { opacity: 0; transform: scale(0.3); }
    }
    @keyframes sweepCycle {
      0%, 4% { opacity: 0; }
      9% { opacity: 0.72; }
      15%, 100% { opacity: 0; }
    }
  `;

  const legendSquares = pal.squares
    .map((sq, i) => `<rect x="${1146 + i * 16}" y="352" width="12" height="12" rx="2.5" fill="${sq}" />`)
    .join('');

  const roleSize = config.role.length > 56 ? 17.5 : 19;

  const body = `
    <rect x="38" y="42" width="334" height="334" rx="14" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1" />
    ${pCells.join('')}

    <rect x="400" y="42" width="832" height="186" rx="14" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1" />
    ${nameBgCells.join('')}
    ${nameRandCells.join('')}
    ${nameLitCells.join('')}
    ${nameSweepCells.join('')}

    <text class="fade" style="--d:0.95s" x="408" y="272" font-size="${roleSize}" font-weight="700" fill="${pal.text}">${escapeXml(config.role)}</text>

    <g class="fade" style="--d:1.1s">
      <rect x="408" y="294" width="124" height="30" rx="8" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1" />
      <rect x="420" y="305" width="8" height="8" rx="2" fill="${pal.squares[3]}" />
      <text x="436" y="314" font-size="13" font-weight="700" fill="${pal.text}">@${escapeXml(config.username)}</text>

      <rect x="544" y="294" width="114" height="30" rx="8" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1" />
      <text x="601" y="314" font-size="13" font-weight="600" text-anchor="middle" fill="${pal.muted}">${escapeXml(config.location)}</text>
    </g>

    <text class="fade" style="--d:1.25s" x="408" y="362" font-size="12" fill="${pal.muted}">${escapeXml(t.headerSub)}</text>
    <text x="1136" y="362" font-size="11" text-anchor="end" fill="${pal.muted}">${escapeXml(t.less)}</text>
    ${legendSquares}
    <text x="1232" y="362" font-size="11" fill="${pal.muted}">${escapeXml(t.more)}</text>
  `;

  return {
    name: 'header',
    svg: wrapSvg({
      width,
      height,
      title: `${config.headerName} — ${config.role}`,
      pal,
      fontCss,
      extraCss,
      body,
    }),
  };
}

export function renderAboutCard(config, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 1280;
  const height = 276;
  const commits = config.about.slice(0, 4);

  const extraCss = `
    .branchLine {
      stroke-dasharray: 150;
      stroke-dashoffset: 0;
      animation: drawBranch 13s cubic-bezier(0.22, 1, 0.36, 1) 0.15s infinite both;
    }
    @keyframes drawBranch {
      0%, 3% { stroke-dashoffset: 150; }
      18%, 82% { stroke-dashoffset: 0; }
      89%, 100% { stroke-dashoffset: 150; }
    }
  `;

  const rows = commits
    .map((c, idx) => {
      const y = 92 + idx * 46;
      const delay = (0.22 + idx * 0.2).toFixed(2);
      const hash = shortHash(`${idx}:${c.message}`);
      const isHead = idx === 0;
      const nodeColor = isHead ? pal.squares[4] : pal.squares[2];
      const msgX = isHead ? 294 : 178;
      const maxChars = isHead ? 72 : 82;
      const msg = c.message.length > maxChars ? `${c.message.slice(0, maxChars - 1)}…` : c.message;

      return `
        <g class="fade" style="--d:${delay}s">
          <rect x="57" y="${y - 10}" width="14" height="14" rx="3.5" fill="${nodeColor}" stroke="${pal.bg}" stroke-width="2" />
          <text x="90" y="${y + 2}" font-size="14" font-weight="700" fill="${pal.squares[pal.mode === 'dark' ? 4 : 3]}">${hash}</text>
          ${
            isHead
              ? `<rect x="166" y="${y - 13}" width="116" height="22" rx="6" fill="${pal.surface}" stroke="${pal.squares[3]}" stroke-width="1" />
                 <text x="224" y="${y + 2}" font-size="11.5" font-weight="700" text-anchor="middle" fill="${pal.text}">HEAD -> main</text>`
              : ''
          }
          <text x="${msgX}" y="${y + 2}" font-size="14.5" fill="${pal.text}">${escapeXml(msg)}</text>
          <text x="1238" y="${y + 2}" font-size="13" text-anchor="end" fill="${pal.muted}">${escapeXml(c.date)}</text>
        </g>
      `;
    })
    .join('');

  const body = `
    <text x="40" y="44" font-size="13" font-weight="700" fill="${pal.muted}">${escapeXml(t.aboutTitle)}</text>
    <line class="branchLine" x1="64" y1="88" x2="64" y2="${92 + (commits.length - 1) * 46}" stroke="${pal.squares[2]}" stroke-width="2.5" stroke-linecap="round" />
    ${rows}
  `;

  return {
    name: 'about',
    svg: wrapSvg({
      width,
      height,
      title: t.aboutTitle,
      pal,
      fontCss,
      extraCss,
      body,
    }),
  };
}

export function renderStackCard(config, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 1280;
  const tools = config.stack.slice(0, 24);
  const cols = 8;
  const tileW = 136;
  const tileH = 114;
  const gap = 16;
  const startX = 40;
  const startY = 68;
  const rowCount = Math.ceil(tools.length / cols);
  const height = startY + rowCount * tileH + Math.max(0, rowCount - 1) * gap + 36;

  const tiles = tools
    .map((tool, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const itemsInRow = r === rowCount - 1 ? tools.length - r * cols : cols;
      const rowOffset = ((cols - itemsInRow) * (tileW + gap)) / 2;
      const x = startX + rowOffset + c * (tileW + gap);
      const y = startY + r * (tileH + gap);
      const delay = (0.08 + idx * 0.05).toFixed(3);
      const accent = pal.squares[1 + (idx % 4)];

      return `
        <g transform="translate(${x}, ${y})">
          <g class="flip" style="--d:${delay}s">
            <rect width="${tileW}" height="${tileH}" rx="12" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1.2" />
            <rect x="114" y="12" width="10" height="10" rx="2.5" fill="${accent}" />
            ${renderIconSvg(tool.icon, { x: 50, y: 24, size: 36, color: pal.text })}
            <text x="${tileW / 2}" y="90" font-size="12.5" font-weight="700" text-anchor="middle" fill="${pal.text}">${escapeXml(tool.name)}</text>
          </g>
        </g>
      `;
    })
    .join('');

  const body = `
    <text x="40" y="42" font-size="13" font-weight="700" fill="${pal.muted}">${escapeXml(t.stackTitle(tools.length))}</text>
    ${tiles}
  `;

  return {
    name: 'stack',
    svg: wrapSvg({
      width,
      height,
      title: t.stackTitle(tools.length),
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderStatsCard(config, data, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 630;
  const height = 340;

  const metrics = [
    { label: t.statsLabels[0], value: data.stats.commits },
    { label: t.statsLabels[1], value: data.stats.prs },
    { label: t.statsLabels[2], value: data.stats.issues },
    { label: t.statsLabels[3], value: data.stats.stars },
    { label: t.statsLabels[4], value: data.stats.repos },
  ];

  const maxVal = Math.max(1000, ...metrics.map((m) => m.value)) * 1.25;
  const maxBlocks = 10;
  const colW = 108;
  const startX = 45;
  const baseY = 264;
  const blockW = 42;
  const blockH = 14;
  const blockPitch = 18;

  const towers = metrics
    .map((m, i) => {
      const cx = startX + i * colW + colW / 2;
      const blocks =
        m.value <= 0
          ? 1
          : Math.min(
              maxBlocks,
              Math.max(1, Math.round((Math.log10(m.value + 1) / Math.log10(maxVal + 1)) * maxBlocks)),
            );

      const rects = [];
      for (let b = 0; b < blocks; b += 1) {
        const y = baseY - (b + 1) * blockPitch;
        const delay = (0.18 + i * 0.12 + b * 0.055).toFixed(3);
        const shadeIdx = m.value <= 0 ? 0 : Math.min(4, 1 + Math.floor((b / maxBlocks) * 4));
        rects.push(
          `<rect class="drop" style="--d:${delay}s" x="${cx - blockW / 2}" y="${y}" width="${blockW}" height="${blockH}" rx="3.5" fill="${pal.squares[shadeIdx]}" />`,
        );
      }

      const topY = baseY - blocks * blockPitch - 12;
      const numDelay = (0.25 + i * 0.12 + blocks * 0.055).toFixed(3);

      return `
        ${rects.join('')}
        <text class="fade" style="--d:${numDelay}s" x="${cx}" y="${topY}" font-size="16" font-weight="700" text-anchor="middle" fill="${pal.text}">${m.value.toLocaleString('en-US')}</text>
        <text x="${cx}" y="294" font-size="12.5" font-weight="600" text-anchor="middle" fill="${pal.muted}">${escapeXml(m.label)}</text>
      `;
    })
    .join('');

  const body = `
    <text x="34" y="42" font-size="13" font-weight="700" fill="${pal.muted}">${escapeXml(t.statsTitle)}</text>
    ${data.isSample ? renderSampleBadge(pal, width - 30, 25, t.sampleData) : ''}
    <line x1="40" y1="${baseY}" x2="${width - 40}" y2="${baseY}" stroke="${pal.border}" stroke-width="1.5" />
    ${towers}
  `;

  return {
    name: 'stats',
    svg: wrapSvg({
      width,
      height,
      title: t.statsTitle,
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderLanguagesCard(config, data, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 630;
  const height = 340;
  const slices = allocateHundredSquares(data.languages, t.otherLang);
  const langSwatches = pal.langSwatches;

  const flatColors = [];
  slices.forEach((s, idx) => {
    const color = langSwatches[idx % langSwatches.length];
    for (let k = 0; k < s.pct; k += 1) {
      flatColors.push(color);
    }
  });

  const gridSquares = [];
  const startX = 36;
  const startY = 74;
  const pitch = 22.5;
  const size = 18.5;

  for (let i = 0; i < 100; i += 1) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = startX + c * pitch;
    const y = startY + r * pitch;
    const delay = (0.08 + i * 0.014).toFixed(3);
    const fill = flatColors[i] || pal.squares[1];
    gridSquares.push(
      `<rect class="pop" style="--d:${delay}s" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" rx="3.5" fill="${fill}" />`,
    );
  }

  const legendRows = slices
    .map((s, idx) => {
      const y = 92 + idx * 38;
      const color = langSwatches[idx % langSwatches.length];
      const delay = (0.25 + idx * 0.1).toFixed(2);
      const barW = Math.max(8, Math.round((s.pct / 100) * 290));
      const pctText = locale === 'tr' ? `%${s.pct}` : `${s.pct}%`;

      return `
        <g class="fade" style="--d:${delay}s">
          <rect x="292" y="${y - 12}" width="14" height="14" rx="3.5" fill="${color}" />
          <text x="316" y="${y}" font-size="13.5" font-weight="700" fill="${pal.text}">${escapeXml(s.name)}</text>
          <text x="592" y="${y}" font-size="13.5" font-weight="700" text-anchor="end" fill="${pal.muted}">${pctText}</text>
          <rect x="292" y="${y + 8}" width="300" height="4" rx="2" fill="${pal.squares[0]}" />
          <rect x="292" y="${y + 8}" width="${barW}" height="4" rx="2" fill="${color}" />
        </g>
      `;
    })
    .join('');

  const body = `
    <text x="34" y="42" font-size="13" font-weight="700" fill="${pal.muted}">${escapeXml(t.langTitle)}</text>
    ${data.isSample ? renderSampleBadge(pal, width - 30, 25, t.sampleData) : ''}
    ${gridSquares.join('')}
    ${legendRows}
  `;

  return {
    name: 'languages',
    svg: wrapSvg({
      width,
      height,
      title: t.langTitle,
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderStreakCard(config, data, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 1280;
  const height = 286;
  const weeks = (data.calendar.weeks || []).slice(-53);
  const days = data.calendar.days || [];
  const { longest, current } = computeStreaks(days);

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  const gStartX = 40;
  const gStartY = 80;
  const pitch = 16;
  const sqSize = 12.5;
  const baseSquares = [];
  const streakSquares = [];
  let streakStep = 0;

  weeks.forEach((week, wIdx) => {
    (week.contributionDays || []).forEach((day, dIdx) => {
      const x = gStartX + wIdx * pitch;
      const y = gStartY + dIdx * pitch;
      const lvl = levelMap[day.contributionLevel] ?? (day.contributionCount > 0 ? 2 : 0);
      const delay = (0.08 + wIdx * 0.02 + dIdx * 0.015).toFixed(3);
      baseSquares.push(
        `<rect class="pop" style="--d:${delay}s" x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="2.8" fill="${pal.squares[lvl]}" />`,
      );

      if (longest.dates.has(day.date)) {
        const sDelay = (1.35 + streakStep * 0.045).toFixed(3);
        streakStep += 1;
        streakSquares.push(
          `<rect class="pop" style="--d:${sDelay}s" x="${x - 1}" y="${y - 1}" width="${sqSize + 2}" height="${sqSize + 2}" rx="3" fill="${pal.highlight}" stroke="${pal.text}" stroke-width="1" />`,
        );
      }
    });
  });

  const fmtRange = (a, b) => `${formatShortDate(a, locale)} – ${formatShortDate(b, locale)}`;
  const unitFor = (n) => (n === 1 ? t.day : t.days);

  const statBoxes = [
    {
      title: t.totalContrib,
      value: `${(data.calendar.totalContributions || 0).toLocaleString('en-US')}`,
      sub: days.length ? fmtRange(days[0].date, days[days.length - 1].date) : t.pastYear,
      highlight: false,
    },
    {
      title: t.currentStreak,
      value: `${current.length} ${unitFor(current.length)}`,
      sub: current.length ? fmtRange(current.start, current.end) : t.noActiveStreak,
      highlight: false,
    },
    {
      title: t.longestStreak,
      value: `${longest.length} ${unitFor(longest.length)}`,
      sub: longest.length ? fmtRange(longest.start, longest.end) : '—',
      highlight: true,
    },
  ];

  const panels = statBoxes
    .map((box, idx) => {
      const y = 66 + idx * 66;
      const delay = (0.5 + idx * 0.16).toFixed(2);
      const borderColor = box.highlight ? pal.squares[3] : pal.border;
      return `
        <g transform="translate(918, ${y})">
          <g class="fade" style="--d:${delay}s">
            <rect width="322" height="56" rx="10" fill="${pal.surface}" stroke="${borderColor}" stroke-width="${box.highlight ? 1.5 : 1}" />
            <text x="16" y="21" font-size="10.5" font-weight="700" fill="${pal.muted}">${escapeXml(box.title)}</text>
            <text x="16" y="42" font-size="11.5" fill="${pal.muted}">${escapeXml(box.sub)}</text>
            <text x="306" y="36" font-size="19" font-weight="700" text-anchor="end" fill="${box.highlight ? pal.squares[pal.mode === 'dark' ? 4 : 3] : pal.text}">${escapeXml(box.value)}</text>
          </g>
        </g>
      `;
    })
    .join('');

  const legend = pal.squares
    .map((sq, i) => `<rect x="${74 + i * 16}" y="220" width="12" height="12" rx="2.5" fill="${sq}" />`)
    .join('');

  const body = `
    <text x="40" y="42" font-size="13" font-weight="700" fill="${pal.muted}">${escapeXml(t.streakTitle)}</text>
    ${data.isSample ? renderSampleBadge(pal, 888, 25, t.sampleData) : ''}
    ${baseSquares.join('')}
    ${streakSquares.join('')}
    ${panels}
    <text x="40" y="230" font-size="11" fill="${pal.muted}">${escapeXml(t.less)}</text>
    ${legend}
    <text x="160" y="230" font-size="11" fill="${pal.muted}">${escapeXml(t.more)}</text>
    <rect x="228" y="220" width="12" height="12" rx="2.5" fill="${pal.highlight}" stroke="${pal.text}" stroke-width="1" />
    <text x="248" y="230" font-size="11" fill="${pal.muted}">${escapeXml(t.longestLegend)}</text>
  `;

  return {
    name: 'streak',
    svg: wrapSvg({
      width,
      height,
      title: t.streakTitle,
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderEcosystemCard(config, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 1280;
  const rows = config.ecosystem || [];
  const startY = 66;
  const rowH = 52;
  const gap = 12;
  const height = startY + rows.length * rowH + Math.max(0, rows.length - 1) * gap + 28;

  const rowsSvg = rows
    .map((item, idx) => {
      const y = startY + idx * (rowH + gap);
      const delay = (0.12 + idx * 0.14).toFixed(2);
      const accent = pal.squares[1 + (idx % 4)];
      return `
        <g transform="translate(40, ${y})">
          <g class="fade" style="--d:${delay}s">
            <rect width="1200" height="${rowH}" rx="10" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1" />
            <rect x="16" y="19" width="14" height="14" rx="3.5" fill="${accent}" />
            <text x="42" y="31" font-size="13.5" font-weight="700" fill="${pal.text}">${escapeXml(item.platform)}</text>
            <text x="230" y="31" font-size="13" font-weight="600" fill="${pal.text}">${escapeXml(item.products)}</text>
            <text x="1182" y="31" font-size="12" text-anchor="end" fill="${pal.muted}">${escapeXml(item.stack)}</text>
          </g>
        </g>
      `;
    })
    .join('');

  const body = `
    <text x="40" y="42" font-size="13" font-weight="700" fill="${pal.muted}">${escapeXml(t.ecosystemTitle)}</text>
    ${rowsSvg}
  `;

  return {
    name: 'ecosystem',
    svg: wrapSvg({
      width,
      height,
      title: t.ecosystemTitle,
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderProjectsHeadingCard(pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 1280;
  const height = 72;
  const dots = Array.from({ length: 12 }, (_, i) => {
    const shade = pal.squares[1 + (i % 4)];
    const delay = (0.08 + i * 0.06).toFixed(2);
    return `<rect class="pop" style="--d:${delay}s" x="${1020 + i * 18}" y="29" width="13" height="13" rx="3" fill="${shade}" />`;
  }).join('');

  const body = `
    <rect x="40" y="27" width="14" height="14" rx="3.5" fill="${pal.squares[3]}" />
    <text x="66" y="40" font-size="15" font-weight="700" fill="${pal.text}">${escapeXml(t.projectsHeading)}</text>
    ${dots}
  `;

  return {
    name: 'projects-heading',
    svg: wrapSvg({
      width,
      height,
      title: t.projectsHeading,
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderProjectCard(project, index, pal, fontCss) {
  const width = 630;
  const height = 216;
  const lines = wrapText(project.description, 64, 2);

  const cornerSquares = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      if ((r + c + index) % 2 === 0 || (r === 1 && c === 1)) {
        const delay = (0.15 + (r + c) * 0.08).toFixed(2);
        const shade = pal.squares[1 + ((r + c + index) % 4)];
        cornerSquares.push(
          `<rect class="pop" style="--d:${delay}s" x="${548 + c * 14}" y="${26 + r * 14}" width="10" height="10" rx="2.5" fill="${shade}" />`,
        );
      }
    }
  }

  let tagX = 594;
  const tagsSvg = [...(project.tags || [])]
    .slice(0, 3)
    .reverse()
    .map((tag, idx) => {
      const tw = Math.max(54, tag.length * 7.6 + 20);
      tagX -= tw + (idx === 0 ? 0 : 8);
      return `
        <rect x="${tagX}" y="156" width="${tw}" height="26" rx="7" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1" />
        <text x="${tagX + tw / 2}" y="173" font-size="11.5" font-weight="600" text-anchor="middle" fill="${pal.muted}">${escapeXml(tag)}</text>
      `;
    })
    .join('');

  const body = `
    <g class="fade" style="--d:${(0.1 + index * 0.12).toFixed(2)}s">
      <rect x="32" y="30" width="16" height="16" rx="4" fill="${pal.squares[3]}" />
      <text x="58" y="45" font-size="21" font-weight="700" fill="${pal.text}">${escapeXml(project.name)}</text>
      ${lines
        .map(
          (line, lIdx) =>
            `<text x="32" y="${88 + lIdx * 24}" font-size="13.5" fill="${pal.muted}">${escapeXml(line)}</text>`,
        )
        .join('')}
      <rect x="32" y="163" width="11" height="11" rx="3" fill="${pal.squares[4]}" />
      <text x="50" y="173" font-size="12.5" font-weight="700" fill="${pal.text}">${escapeXml(project.language)}</text>
      ${tagsSvg}
    </g>
    ${cornerSquares.join('')}
  `;

  return {
    name: `project-${index + 1}`,
    svg: wrapSvg({
      width,
      height,
      title: `${project.name} — ${project.description}`,
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderLinkCard(link, index, pal, fontCss) {
  const width = 300;
  const height = 96;
  const handleSize = link.handle.length > 26 ? 8.6 : 10.5;

  const miniDots = [0, 1, 2, 3]
    .map((i) => {
      const r = Math.floor(i / 2);
      const c = i % 2;
      const delay = (0.15 + index * 0.08 + i * 0.06).toFixed(2);
      return `<rect class="pop" style="--d:${delay}s" x="${262 + c * 11}" y="${37 + r * 11}" width="8" height="8" rx="2" fill="${pal.squares[1 + ((i + index) % 4)]}" />`;
    })
    .join('');

  const body = `
    <g class="fade" style="--d:${(0.08 + index * 0.09).toFixed(2)}s">
      <rect x="18" y="22" width="50" height="50" rx="12" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1.2" />
      ${renderIconSvg(link.icon, { x: 31, y: 35, size: 24, color: pal.text })}
      <text x="80" y="43" font-size="16" font-weight="700" fill="${pal.text}">${escapeXml(link.label)}</text>
      <text x="80" y="64" font-size="${handleSize}" fill="${pal.muted}">${escapeXml(link.handle)}</text>
    </g>
    ${miniDots}
  `;

  return {
    name: `link-${index + 1}`,
    svg: wrapSvg({
      width,
      height,
      title: `${link.label} (${link.handle})`,
      pal,
      fontCss,
      body,
    }),
  };
}

export function renderFooterCard(config, pal, fontCss, locale = 'en') {
  const t = ui(locale);
  const width = 1280;
  const height = 116;

  const barSquares = Array.from({ length: 24 }, (_, i) => {
    const x = 350 + i * 22;
    const shade = pal.squares[1 + Math.min(3, Math.floor((i / 24) * 4))];
    const delay = (0.3 + i * 0.065).toFixed(3);
    return `
      <rect x="${x}" y="41" width="16" height="16" rx="3.5" fill="${pal.squares[0]}" />
      <rect class="pop" style="--d:${delay}s" x="${x}" y="41" width="16" height="16" rx="3.5" fill="${shade}" />
    `;
  }).join('');

  const body = `
    <text class="fade" style="--d:0.1s" x="40" y="55" font-size="16" font-weight="700" fill="${pal.text}">$ git push origin main</text>
    ${barSquares}
    <text class="fade" style="--d:1.95s" x="1238" y="55" font-size="15" font-weight="700" text-anchor="end" fill="${pal.squares[pal.mode === 'dark' ? 4 : 3]}">${escapeXml(t.footerStatus)}</text>
    <text x="40" y="88" font-size="11.5" fill="${pal.muted}">@${escapeXml(config.username)} • ${escapeXml(t.footerSub)}</text>
    <text x="1238" y="88" font-size="11.5" text-anchor="end" fill="${pal.muted}">profile/config.json</text>
  `;

  return {
    name: 'footer',
    svg: wrapSvg({
      width,
      height,
      title: `git push origin main — ${t.footerStatus}`,
      pal,
      fontCss,
      body,
    }),
  };
}
