import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const fontDir = path.join(rootDir, 'node_modules', '@fontsource', 'jetbrains-mono', 'files');

let font400Promise;
let font700Promise;
const subsetCache = new Map();

async function loadFontBuffers() {
  if (!font400Promise) {
    font400Promise = fs.readFile(path.join(fontDir, 'jetbrains-mono-latin-400-normal.woff2'));
  }
  if (!font700Promise) {
    font700Promise = fs.readFile(path.join(fontDir, 'jetbrains-mono-latin-700-normal.woff2'));
  }
  return Promise.all([font400Promise, font700Promise]);
}

export async function buildEmbeddedFontCss(textSamples) {
  const combined = [...new Set(`${textSamples.join('')}0123456789%+-./:()[]-> `.split(''))].sort().join('');
  const [buf400, buf700] = await loadFontBuffers();

  const getSubsetB64 = async (weight, buf) => {
    const key = `${weight}:${combined}`;
    if (subsetCache.has(key)) return subsetCache.get(key);
    const subset = await subsetFont(buf, combined, { targetFormat: 'woff2' });
    const b64 = Buffer.from(subset).toString('base64');
    subsetCache.set(key, b64);
    return b64;
  };

  const [b64Regular, b64Bold] = await Promise.all([
    getSubsetB64(400, buf400),
    getSubsetB64(700, buf700),
  ]);

  return `
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 400;
      src: url('data:font/woff2;base64,${b64Regular}') format('woff2');
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      src: url('data:font/woff2;base64,${b64Bold}') format('woff2');
    }
  `;
}
