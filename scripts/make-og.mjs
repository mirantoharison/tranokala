// Régénère public/og.png : l'image d'aperçu quand on partage le lien (LinkedIn, WhatsApp, Facebook…).
// Usage : npm run og   (à relancer après un changement de nom, de métier ou de phrase d'accroche).
//
// IMPORTANT : l'image est faite par un navigateur sans fenêtre (Edge ou Chrome, --headless --screenshot)
// à partir d'une page HTML générée ici. Pas de dépendance npm de capture (Puppeteer, Playwright) : un
// navigateur Chromium est déjà sur la machine. Chemin à forcer avec la variable BROWSER si besoin.
import { existsSync, mkdtempSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { PROFILE, PROJECTS } from '../src/data.js';
import { drawBaobab } from '../src/baobab.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = join(ROOT, 'public', 'og.png');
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

/** Page de l'aperçu : nom, métier, phrase d'accroche, projets, et un baobab ASCII comme sur le site. */
function buildPage(fontUrl) {
  // « RANDRIAMAMPIANINA Miranto Harison » : le prénom d'usage en grand, le nom complet en dessous.
  const [lastName, ...firstNames] = PROFILE.name.split(' ');
  const projectNames = PROJECTS.slice(0, 4).map((p) => p.title.split(' — ')[0]);
  const tree = drawBaobab(11, 64, 46);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Cascadia; src: url('${fontUrl}') format('woff2'); font-weight: 200 700; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    position: relative; padding: 64px 72px; font-family: Cascadia, Consolas, monospace; color: #d6d6e0;
    background: #07070b radial-gradient(#2a2a3a 1px, transparent 1.2px) 0 0 / 22px 22px;
  }
  .prompt { font-size: 22px; color: #8be36b; font-weight: 700; }
  .prompt span { color: #6a6a80; font-weight: 400; }
  h1 { margin-top: 26px; font-size: 92px; line-height: 1; color: #f2f2f8; letter-spacing: -1px; }
  .full { margin-top: 10px; font-size: 22px; color: #8a8aa0; }
  .role { margin-top: 30px; font-size: 32px; color: #b48cff; font-weight: 700; max-width: 760px; line-height: 1.25; }
  .pitch { margin-top: 18px; font-size: 25px; line-height: 1.45; max-width: 760px; }
  .foot { position: absolute; left: 72px; bottom: 56px; font-size: 21px; color: #8a8aa0; }
  .foot b { color: #6cb6ff; font-weight: 400; }
  pre { position: absolute; right: 20px; bottom: -8px; font: 8.6px/8.6px Cascadia, monospace; color: #5d5d75; }
  .frame { position: absolute; inset: 18px; border: 1px solid #2c2c3c; border-radius: 10px; pointer-events: none; }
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

const browser = BROWSER_CANDIDATES.find((path) => existsSync(path));
if (!browser) {
  console.error('Aucun navigateur Chromium trouvé : indique son chemin avec la variable BROWSER.');
  process.exit(1);
}

const workDir = mkdtempSync(join(tmpdir(), 'og-'));
try {
  const page = join(workDir, 'og.html');
  writeFileSync(page, buildPage(pathToFileURL(FONT).href), 'utf8');
  const shot = join(workDir, 'og.png');
  // IMPORTANT : --virtual-time-budget laisse le temps à la police de charger avant la capture ;
  // --hide-scrollbars évite une barre grise sur le bord droit.
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${WIDTH},${HEIGHT}`, '--virtual-time-budget=3000', `--screenshot=${shot}`,
    pathToFileURL(page).href,
  ], { stdio: 'ignore', timeout: 60_000 });
  copyFileSync(shot, OUTPUT);
  console.log(`Aperçu écrit : ${OUTPUT}`);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
