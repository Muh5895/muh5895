import sharp from 'sharp';

function colorDistance(a, b) {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function medianColor(samples) {
  const sortNum = (arr) => [...arr].sort((x, y) => x - y)[Math.floor(arr.length / 2)];
  return {
    r: sortNum(samples.map((s) => s.r)),
    g: sortNum(samples.map((s) => s.g)),
    b: sortNum(samples.map((s) => s.b)),
  };
}

export async function avatarToGrid(imagePath, gridSize = 40) {
  const { data, info } = await sharp(imagePath)
    .ensureAlpha()
    .resize(gridSize, gridSize, { fit: 'cover', position: 'attention' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = [];
  for (let i = 0; i < gridSize * gridSize; i += 1) {
    const offset = i * info.channels;
    pixels.push({
      r: data[offset],
      g: data[offset + 1],
      b: data[offset + 2],
      a: data[offset + 3],
    });
  }

  // Sample outer border pixels to detect a uniform plain background (light studio OR green/solid backdrop).
  const borderSamples = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (x <= 1 || y <= 1 || x >= gridSize - 2 || y >= gridSize - 2) {
        const p = pixels[y * gridSize + x];
        if (p.a > 200) borderSamples.push(p);
      }
    }
  }

  const bgColor = borderSamples.length ? medianColor(borderSamples) : { r: 255, g: 255, b: 255 };
  const borderMatches = borderSamples.filter((p) => colorDistance(p, bgColor) < 55).length;
  const hasUniformBg = borderSamples.length > 0 && borderMatches / borderSamples.length > 0.48;

  const luminances = [];
  const mask = new Array(gridSize * gridSize).fill(true);

  for (let i = 0; i < pixels.length; i += 1) {
    const p = pixels[i];
    if (p.a < 64 || (hasUniformBg && colorDistance(p, bgColor) < 62)) {
      mask[i] = false;
      continue;
    }
    const lum = 0.2126 * p.r + 0.7152 * p.g + 0.0722 * p.b;
    luminances.push(lum);
  }

  const minLum = luminances.length ? Math.min(...luminances) : 0;
  const maxLum = luminances.length ? Math.max(...luminances) : 255;
  const span = Math.max(24, maxLum - minLum);

  // Return normalized darkness (0..1) per cell, or -1 for empty background.
  const grid = [];
  for (let y = 0; y < gridSize; y += 1) {
    const row = [];
    for (let x = 0; x < gridSize; x += 1) {
      const idx = y * gridSize + x;
      if (!mask[idx]) {
        row.push(-1);
        continue;
      }
      const p = pixels[idx];
      const lum = 0.2126 * p.r + 0.7152 * p.g + 0.0722 * p.b;
      const normLight = Math.max(0, Math.min(1, (lum - minLum) / span));
      row.push(normLight);
    }
    grid.push(row);
  }

  return grid;
}

export function mapShadeIndex(normLight, mode) {
  if (normLight < 0) return -1;
  // Flip luminance mapping between light and dark mode so subjects and highlights stay readable.
  // Light mode: darker parts of subject -> deeper/fuller shades (index 6), highlights -> lighter shades (index 0).
  // Dark mode: darker parts -> rich mid-bright accent, bright highlights (eyes/teeth/rim light) -> brightest shade (index 6).
  const t = mode === 'light' ? 1 - normLight : 0.35 + normLight * 0.65;
  return Math.max(0, Math.min(6, Math.round(t * 6)));
}
