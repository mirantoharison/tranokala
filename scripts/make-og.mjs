// Régénère les images d'aperçu quand on partage un lien (LinkedIn, WhatsApp, Facebook…) :
// - public/og.png : le site (nom, métier, accroche) ;
// - public/og/<projet>.png : une par projet (titre, objectif, stack, capture), pour les liens
//   /projects/<projet>/ générés par vite.config.js.
// - public/icons/ : icônes de l'appli installable (PWA), tirées de favicon.svg.
// Usage : npm run og   (à relancer après un changement de profil, de projet ou de capture).
//
// IMPORTANT : l'image est faite par un navigateur sans fenêtre (Edge ou Chrome, --headless --screenshot)
// à partir d'une page HTML générée ici. Pas de dépendance npm de capture (Puppeteer, Playwright) : un
// navigateur Chromium est déjà sur la machine. Chemin à forcer avec la variable BROWSER si besoin.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { PROFILE, PROJECTS } from '../src/data.js';
import { drawBaobab } from '../src/baobab.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = join(ROOT, 'public', 'og.png');
const PROJECT_DIR = join(ROOT, 'public', 'og');
const SHOTS_DIR = join(ROOT, 'public', 'shots');
const ICON_DIR = join(ROOT, 'public', 'icons');
const FAVICON = join(ROOT, 'public', 'favicon.svg');
// Icônes de l'appli : « any » (coins arrondis du favicon) et « maskable » (fond plein, motif dans la zone
// sûre de 80 %, que le téléphone découpe en rond ou en carré arrondi).
const ICONS = [
  { file: 'icon-192.png', size: 192, isMaskable: false },
  { file: 'icon-512.png', size: 512, isMaskable: false },
  { file: 'maskable-512.png', size: 512, isMaskable: true },
  { file: 'apple-touch-icon.png', size: 180, isMaskable: true },
];
const FONT = join(ROOT, 'node_modules', '@fontsource-variable', 'cascadia-code', 'files', 'cascadia-code-latin-wght-normal.woff2');
// Taille recommandée par Facebook / LinkedIn (ratio 1,91:1) ; WhatsApp la recadre en carré au centre.
const WIDTH = 1200;
const HEIGHT = 630;

const BROWSER_CANDIDATES = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
].filter(Boolean);

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Espaces insécables entre les trois derniers mots : jamais un « Z. » seul sur la dernière ligne.
const noOrphan = (text) => text.replace(/ (\S+) (\S+)$/, '\u00a0$1\u00a0$2');

/** Styles communs aux aperçus : fond pointillé et cadre du terminal, mêmes couleurs que le thème sombre. */
function baseStyle(fontUrl) {
  return `
  @font-face { font-family: Cascadia; src: url('${fontUrl}') format('woff2'); font-weight: 200 700; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    position: relative; padding: 64px 72px; font-family: Cascadia, Consolas, monospace; color: #d6d6e0;
    background: #07070b radial-gradient(#2a2a3a 1px, transparent 1.2px) 0 0 / 22px 22px;
  }
  .prompt { font-size: 22px; color: #8be36b; font-weight: 700; }
  .prompt span { color: #6a6a80; font-weight: 400; }
  .foot { position: absolute; left: 72px; bottom: 56px; font-size: 21px; color: #8a8aa0; }
  .foot b { color: #6cb6ff; font-weight: 400; }
  pre { position: absolute; right: 20px; bottom: -8px; font: 8.6px/8.6px Cascadia, monospace; color: #5d5d75; }
  .frame { position: absolute; inset: 18px; border: 1px solid #2c2c3c; border-radius: 10px; pointer-events: none; }`;
}

/** Page de l'aperçu : nom, métier, phrase d'accroche, projets, et un baobab ASCII comme sur le site. */
function buildPage(fontUrl) {
  // « RANDRIAMAMPIANINA Miranto Harison » : le prénom d'usage en grand, le nom complet en dessous.
  const [lastName, ...firstNames] = PROFILE.name.split(' ');
  const projectNames = PROJECTS.slice(0, 4).map((p) => p.title.split(' — ')[0]);
  const tree = drawBaobab(11, 64, 46);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${baseStyle(fontUrl)}
  h1 { margin-top: 26px; font-size: 92px; line-height: 1; color: #f2f2f8; letter-spacing: -1px; }
  .full { margin-top: 10px; font-size: 22px; color: #8a8aa0; }
  .role { margin-top: 30px; font-size: 32px; color: #6cb6ff; font-weight: 700; max-width: 760px; line-height: 1.25; }
  .pitch { margin-top: 18px; font-size: 25px; line-height: 1.45; max-width: 760px; }
</style></head><body>
  <div class="frame"></div>
  <pre>${escapeHtml(tree)}</pre>
  <p class="prompt">${escapeHtml(PROFILE.user)}@portfolio <span>~ $ whoami</span></p>
  <h1>${escapeHtml(firstNames[0] ?? PROFILE.name)}</h1>
  <p class="full">${escapeHtml([...firstNames, lastName].join(' '))}</p>
  <p class="role">${escapeHtml(PROFILE.role)}</p>
  <p class="pitch">${noOrphan(escapeHtml(PROFILE.pitch))}</p>
  <p class="foot">${escapeHtml(PROFILE.location)} · ${escapeHtml(PROFILE.availability)}<br><b>projets :</b> ${escapeHtml(projectNames.join(' · '))}</p>
</body></html>`;
}

/**
 * Aperçu d'un projet : titre, nature, objectif et stack à gauche ; sa capture (vignette choisie ou
 * première capture) à droite, entière. Sans capture, un baobab comme sur l'aperçu général.
 */
function buildProjectPage(project, fontUrl) {
  const [name, kind = ''] = project.title.split(' — ');
  const shot = project.cover?.file ?? project.shots?.[0]?.file;
  const visual = shot
    ? `<div class="shot"><img src="${pathToFileURL(join(SHOTS_DIR, shot)).href}" alt=""></div>`
    : `<pre>${escapeHtml(drawBaobab(11, 64, 46))}</pre>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${baseStyle(fontUrl)}
  .text { width: ${shot ? 560 : 760}px; }
  h1 { margin-top: 26px; font-size: 76px; line-height: 1; color: #f2f2f8; letter-spacing: -1px; }
  .kind { margin-top: 16px; font-size: 30px; color: #6cb6ff; font-weight: 700; line-height: 1.25; }
  .goal { margin-top: 22px; font-size: 25px; line-height: 1.45; }
  .stack { margin-top: 22px; font-size: 21px; color: #6cb6ff; }
  .shot {
    position: absolute; right: 64px; top: 64px; bottom: 64px; width: 470px; display: flex; align-items: center;
    justify-content: center; border: 1px solid #2c2c3c; border-radius: 6px; background: #11111a; overflow: hidden;
  }
  .shot img { max-width: 100%; max-height: 100%; object-fit: contain; }
</style></head><body>
  <div class="frame"></div>
  ${visual}
  <div class="text">
    <p class="prompt">${escapeHtml(PROFILE.user)}@portfolio <span>~ $ projects ${escapeHtml(project.id)}</span></p>
    <h1>${escapeHtml(name)}</h1>
    ${kind ? `<p class="kind">${escapeHtml(kind)}</p>` : ''}
    <p class="goal">${noOrphan(escapeHtml(project.goal))}</p>
    <p class="stack">${escapeHtml(project.stack.join(' · '))}</p>
  </div>
  <p class="foot">${escapeHtml(PROFILE.name)}</p>
</body></html>`;
}

const browser = BROWSER_CANDIDATES.find((path) => existsSync(path));
if (!browser) {
  console.error('Aucun navigateur Chromium trouvé : indique son chemin avec la variable BROWSER.');
  process.exit(1);
}

const workDir = mkdtempSync(join(tmpdir(), 'og-'));
/** Capture une page HTML en PNG (1200×630 par défaut) avec le navigateur sans fenêtre. */
function capture(html, output, width = WIDTH, height = HEIGHT) {
  const page = join(workDir, 'page.html');
  const shot = join(workDir, 'shot.png');
  writeFileSync(page, html, 'utf8');
  // IMPORTANT : --virtual-time-budget laisse le temps à la police et à l'image de charger avant la capture ;
  // --hide-scrollbars évite une barre grise sur le bord droit.
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${width},${height}`, '--virtual-time-budget=3000', `--screenshot=${shot}`,
    // Fond transparent : les coins arrondis des icônes « any » ne doivent pas ressortir en blanc.
    '--allow-file-access-from-files', '--default-background-color=00000000', pathToFileURL(page).href,
  ], { stdio: 'ignore', timeout: 60_000 });
  copyFileSync(shot, output);
  console.log(`Aperçu écrit : ${output}`);
}

try {
  const fontUrl = pathToFileURL(FONT).href;
  capture(buildPage(fontUrl), OUTPUT);
  mkdirSync(PROJECT_DIR, { recursive: true });
  for (const project of PROJECTS) capture(buildProjectPage(project, fontUrl), join(PROJECT_DIR, `${project.id}.png`));
  mkdirSync(ICON_DIR, { recursive: true });
  for (const { file, size, isMaskable } of ICONS) {
    const inner = isMaskable ? Math.round(size * 0.8) : size;
    const html = `<!doctype html><html><head><style>
      * { margin: 0; } html, body { width: ${size}px; height: ${size}px; overflow: hidden; }
      body { display: grid; place-items: center; background: ${isMaskable ? '#07070b' : 'transparent'}; }
      img { width: ${inner}px; height: ${inner}px; display: block; }
    </style></head><body><img src="${pathToFileURL(FAVICON).href}" alt=""></body></html>`;
    capture(html, join(ICON_DIR, file), size, size);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
