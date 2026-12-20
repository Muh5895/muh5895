export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function shortHash(input) {
  let h = 0x811c9dc5;
  const str = String(input ?? '');
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(7, '0').slice(0, 7);
}

export function wrapText(text, maxChars = 64, maxLines = 2) {
  const words = String(text ?? '').trim().split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
      continue;
    }
    if (current) {
      lines.push(current);
      if (lines.length === maxLines) {
        const prev = lines[maxLines - 1];
        lines[maxLines - 1] = `${prev.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
        return lines;
      }
    }
    current = word;
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function formatShortDate(iso, locale = 'en') {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  const months =
    locale === 'tr'
      ? ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[Math.max(0, Math.min(11, Number(m) - 1))] || m;
  return locale === 'tr' ? `${Number(d)} ${month} ${y}` : `${month} ${Number(d)}, ${y}`;
}

export function renderSampleBadge(pal, x, y, label = 'Sample data') {
  const w = Math.max(92, label.length * 7.2 + 28);
  const h = 22;
  return `
    <g transform="translate(${x - w}, ${y})">
      <rect width="${w}" height="${h}" rx="6" fill="${pal.badgeBg}" stroke="${pal.border}" stroke-width="1" />
      <rect x="8" y="8" width="6" height="6" rx="1.5" fill="${pal.squares[3]}" />
      <text x="20" y="15" font-size="10.5" font-weight="600" fill="${pal.muted}">${escapeXml(label)}</text>
    </g>
  `;
}

export function wrapSvg({ width, height, title, pal, fontCss, extraCss = '', body }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style><![CDATA[
    ${fontCss}
    * {
      box-sizing: border-box;
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .pop {
      transform-box: fill-box;
      transform-origin: center;
      animation: popCycle 13s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0s) infinite both;
    }
    .fade {
      animation: fadeCycle 13s ease-out var(--d, 0s) infinite both;
    }
    .drop {
      transform-box: fill-box;
      transform-origin: center;
      animation: dropCycle 13s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0s) infinite both;
    }
    .flip {
      transform-box: fill-box;
      transform-origin: center;
      animation: flipCycle 13s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0s) infinite both;
    }
    @keyframes popCycle {
      0%, 3% { opacity: 0; transform: scale(0.25); }
      7% { opacity: 1; transform: scale(1.08); }
      10%, 82% { opacity: 1; transform: scale(1); }
      88%, 100% { opacity: 0; transform: scale(0.25); }
    }
    @keyframes fadeCycle {
      0%, 4% { opacity: 0; transform: translateY(6px); }
      10%, 82% { opacity: 1; transform: translateY(0); }
      88%, 100% { opacity: 0; transform: translateY(-4px); }
    }
    @keyframes dropCycle {
      0%, 4% { opacity: 0; transform: translateY(-22px) scale(0.7); }
      9% { opacity: 1; transform: translateY(2px) scale(1.03); }
      12%, 82% { opacity: 1; transform: translateY(0) scale(1); }
      88%, 100% { opacity: 0; transform: translateY(10px) scale(0.7); }
    }
    @keyframes flipCycle {
      0%, 3% { opacity: 0; transform: scaleX(0.08); }
      8% { opacity: 1; transform: scaleX(1.04); }
      11%, 82% { opacity: 1; transform: scaleX(1); }
      88%, 100% { opacity: 0; transform: scaleX(0.08); }
    }
    ${extraCss}
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
      .pop, .fade, .drop, .flip, .litSq {
        opacity: 1 !important;
        transform: none !important;
      }
      .randSq {
        opacity: 0.14 !important;
      }
      .sweepSq {
        opacity: 0 !important;
      }
      .branchLine {
        stroke-dashoffset: 0 !important;
      }
    }
  ]]></style>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${pal.bg}" stroke="${pal.border}" stroke-width="1.5" />
  ${body}
</svg>
`;
}
