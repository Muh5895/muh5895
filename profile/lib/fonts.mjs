import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const fontDir = path.join(rootDir, 'node_modules', '@fontsource', 'jetbrains-mono', 'files');

const buffers = new Map();
const subsetCache = new Map();

async function loadFontBuffer(subset, weight) {
  const key = `${subset}-${weight}`;
  if (!buffers.has(key)) {
    buffers.set(
      key,
      fs.readFile(path.join(fontDir, `jetbrains-mono-${subset}-${weight}-normal.woff2`)),
    );
  }
  return buffers.get(key);
}

async function getSubsetB64(subset, weight, chars) {
  const cacheKey = `${subset}:${weight}:${chars}`;
  if (subsetCache.has(cacheKey)) return subsetCache.get(cacheKey);
  const buf = await loadFontBuffer(subset, weight);
  const out = await subsetFont(buf, chars, { targetFormat: 'woff2' });
  const b64 = Buffer.from(out).toString('base64');
  subsetCache.set(cacheKey, b64);
  return b64;
}

export async function buildEmbeddedFontCss(textSamples) {
  const combined = [...new Set(`${textSamples.join('')}0123456789%+-./:()[]-> `.split(''))]
    .sort()
    .join('');

  const hasExt = /[\u0100-\u024F\u1E00-\u1EFF]/.test(combined);
  const [b64Latin400, b64Latin700] = await Promise.all([
    getSubsetB64('latin', 400, combined),
    getSubsetB64('latin', 700, combined),
  ]);

  let css = `
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 400;
      unicode-range: U+0000-00FF, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+FEFF, U+FFFD;
      src: url('data:font/woff2;base64,${b64Latin400}') format('woff2');
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      unicode-range: U+0000-00FF, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+FEFF, U+FFFD;
      src: url('data:font/woff2;base64,${b64Latin700}') format('woff2');
    }
  `;

  if (hasExt) {
    const extChars = [...new Set(combined.match(/[\u0100-\u024F\u1E00-\u1EFF]/g) || [])].join('');
    const [b64Ext400, b64Ext700] = await Promise.all([
      getSubsetB64('latin-ext', 400, extChars),
      getSubsetB64('latin-ext', 700, extChars),
    ]);
    css += `
      @font-face {
        font-family: 'JetBrains Mono';
        font-style: normal;
        font-weight: 400;
        unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D1, U+02D7, U+02DD-02FF, U+1E00-1EFF;
        src: url('data:font/woff2;base64,${b64Ext400}') format('woff2');
      }
      @font-face {
        font-family: 'JetBrains Mono';
        font-style: normal;
        font-weight: 700;
        unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D1, U+02D7, U+02DD-02FF, U+1E00-1EFF;
        src: url('data:font/woff2;base64,${b64Ext700}') format('woff2');
      }
    `;
  }

  return css;
}
