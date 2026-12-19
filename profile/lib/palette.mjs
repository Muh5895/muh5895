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
      langSwatches: ['#E1141A', '#9A0B10', '#D97706', '#F08A80', '#5A0D12', '#7A5E5A'],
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
      langSwatches: ['#FF5A5E', '#E1141A', '#F59E0B', '#F08A80', '#9A1218', '#7A5E5A'],
    },
  },
  purple: {
    light: {
      bg: '#F7F3FC',
      surface: '#EFE7FA',
      border: '#DCCCEE',
      text: '#160B26',
      muted: '#685685',
      squares: ['#EAE1F6', '#CFB3F2', '#9863DF', '#6B28C8', '#3B0764'],
      highlight: '#7C3AED',
      sweep: '#FFFFFF',
      badgeBg: '#EAE1F6',
      langSwatches: ['#6B28C8', '#3B0764', '#9863DF', '#DB2777', '#4C1D95', '#685685'],
    },
    dark: {
      bg: '#0D0814',
      surface: '#140D20',
      border: '#2D1E45',
      text: '#F4EEFF',
      muted: '#A392C2',
      squares: ['#1B122B', '#371B58', '#58298E', '#7C3AED', '#A855F7'],
      highlight: '#C084FC',
      sweep: '#F5EEFF',
      badgeBg: '#1B122B',
      langSwatches: ['#A855F7', '#7C3AED', '#58298E', '#EC4899', '#38BDF8', '#A392C2'],
    },
  },
};

export function getPalette(themeName = 'purple', mode = 'dark') {
  const theme = PALETTES[themeName] || PALETTES.purple;
  const pal = theme[mode] || theme.dark;
  return {
    ...pal,
    mode,
    portraitShades: buildSevenShades(pal.squares),
  };
}
