function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

function buildSevenShades(squares) {
  // Interpolate smoothly across the 4 active accent squares (index 1..4) into 7 shades.
  const stops = squares.slice(1);
  const shades = [];
  for (let i = 0; i < 7; i += 1) {
    const pos = (i / 6) * (stops.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(stops.length - 1, lo + 1);
    shades.push(mixHex(stops[lo], stops[hi], pos - lo));
  }
  return shades;
}

export const PALETTES = {
  red: {
    light: {
      bg: '#FBF3EC',
      surface: '#F6E9DF',
      border: '#EAD3CC',
      text: '#1E0B0C',
      muted: '#7A5E5A',
      squares: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
      highlight: '#FF4D52',
      sweep: '#FFFFFF',
      badgeBg: '#F1E2DD',
    },
    dark: {
      bg: '#140A0B',
      surface: '#1C0E10',
      border: '#2E1A1C',
      text: '#FBF3EC',
      muted: '#A98F8B',
      squares: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
      highlight: '#FF8A8E',
      sweep: '#FFF2F0',
      badgeBg: '#24100F',
    },
  },
};

export function getPalette(themeName = 'red', mode = 'dark') {
  const theme = PALETTES[themeName] || PALETTES.red;
  const pal = theme[mode] || theme.dark;
  return {
    ...pal,
    mode,
    portraitShades: buildSevenShades(pal.squares),
  };
}
