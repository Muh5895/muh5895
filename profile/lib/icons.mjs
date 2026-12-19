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
