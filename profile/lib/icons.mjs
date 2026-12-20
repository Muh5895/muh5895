import * as simpleIcons from 'simple-icons';

const SLUG_MAP = {
  typescript: 'siTypescript',
  javascript: 'siJavascript',
  kotlin: 'siKotlin',
  html5: 'siHtml5',
  css: 'siCss',
  css3: 'siCss',
  react: 'siReact',
  nextdotjs: 'siNextdotjs',
  nextjs: 'siNextdotjs',
  jetpackcompose: 'siJetpackcompose',
  compose: 'siJetpackcompose',
  tailwindcss: 'siTailwindcss',
  tailwind: 'siTailwindcss',
  nodedotjs: 'siNodedotjs',
  nodejs: 'siNodedotjs',
  express: 'siExpress',
  supabase: 'siSupabase',
  postgresql: 'siPostgresql',
  postgres: 'siPostgresql',
  tanstack: 'siTanstack',
  vite: 'siVite',
  framer: 'siFramer',
  radixui: 'siRadixui',
  materialdesign: 'siMaterialdesign',
  material3: 'siMaterialdesign',
  betterauth: 'siBetterauth',
  discorddotjs: 'siDiscorddotjs',
  discord: 'siDiscord',
  git: 'siGit',
  github: 'siGithub',
  instagram: 'siInstagram',
  youtube: 'siYoutube',
  rocket: 'siRocket',
  x: 'siX',
  gmail: 'siGmail',
  android: 'siAndroid',
};

const LINE_ICONS = {
  website: `
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9" />
    <ellipse cx="12" cy="12" rx="4.2" ry="9" fill="none" stroke="currentColor" stroke-width="1.7" />
    <line x1="3.5" y1="9" x2="20.5" y2="9" stroke="currentColor" stroke-width="1.7" />
    <line x1="3.5" y1="15" x2="20.5" y2="15" stroke="currentColor" stroke-width="1.7" />
  `,
  linkedin: `
    <rect x="3" y="3" width="18" height="18" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.9" />
    <line x1="8" y1="10.5" x2="8" y2="16.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    <circle cx="8" cy="7.5" r="1.1" fill="currentColor" />
    <path d="M12 16.5v-4.2a2.2 2.2 0 0 1 4.4 0v4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  `,
  email: `
    <rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9" />
    <path d="M4.2 6.5 L12 12.6 L19.8 6.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
  `,
  terminal: `
    <rect x="3" y="4" width="18" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9" />
    <path d="M7.5 9.5 L10.5 12 L7.5 14.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
    <line x1="12.5" y1="14.5" x2="16.5" y2="14.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
  `,
  funteknoloji: `
    <polygon points="12,9.2 14.4,10.6 14.4,13.4 12,14.8 9.6,13.4 9.6,10.6" fill="currentColor" />
    <path d="M12 7.2 L16.2 9.6 L16.2 14.4 L12 16.8 L7.8 14.4 L7.8 9.6 Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-dasharray="16 2.8 6 2.8" />
    <path d="M7.6 7.0 L12 4.5 L16.4 7.0 M18.4 9.2 L18.4 14.8 L13.4 17.7 M10.6 17.7 L5.6 14.8 L5.6 9.2" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M10.7 2.8 L3.6 6.9 L3.6 12.8 M14.2 3.3 L20.4 6.9 L20.4 15.6 M4.9 17.8 L12 21.8 L18.1 18.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="12" cy="2.3" r="1.25" fill="none" stroke="currentColor" stroke-width="1.35" />
    <circle cx="3.6" cy="16.9" r="1.25" fill="none" stroke="currentColor" stroke-width="1.35" />
    <circle cx="20.4" cy="16.9" r="1.25" fill="none" stroke="currentColor" stroke-width="1.35" />
  `,
};

export function renderIconSvg(iconName, { x = 0, y = 0, size = 24, color = '#FFFFFF' } = {}) {
  const key = String(iconName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const line = LINE_ICONS[key];
  if (line) {
    const scale = size / 24;
    return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})" style="color:${color}">${line}</g>`;
  }

  const siKey = SLUG_MAP[key] || `si${key.charAt(0).toUpperCase()}${key.slice(1)}`;
  const icon = simpleIcons[siKey];
  const scale = size / 24;
  if (icon?.path) {
    return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="${color}" /></g>`;
  }

  return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})" style="color:${color}">${LINE_ICONS.terminal}</g>`;
}
