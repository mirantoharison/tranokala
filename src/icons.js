// Logos officiels des technologies, tirés de Simple Icons (licence CC0, une icône SVG par marque).
// IMPORTANT : import nommé icône par icône, pour que le build n'embarque que celles-ci et pas les 3 000.
// Absentes de Simple Icons (marque retirée à la demande de son éditeur, ou jamais ajoutée) : brandLogos.js
// en fournit une partie en couleurs (Slack, Teams, ChatGPT, Playwright…).
import {
  siCapacitor, siChakraui, siElectron, siExpress, siFigma, siGo, siJavascript, siJira, siJquery, siKoa,
  siGithub, siGmail, siGoogle, siGooglemaps, siMongodb, siMui, siMysql, siN8n, siPhp, siPostgresql, siPuppeteer, siPython, siReact, siRefine, siRust,
  siShadcnui, siSqlite, siTailwindcss, siTauri, siTrello, siTypescript, siZapier, siZendesk,
  siNodedotjs, siVite, siAndroid, siElevenlabs, siWebauthn, siCloudflareworkers,
} from 'simple-icons';

// Clé = nom affiché dans data.js (SKILLS, TOOLS).
const ICONS = {
  JavaScript: siJavascript, TypeScript: siTypescript, Python: siPython, Rust: siRust, Go: siGo,
  React: siReact, 'Tailwind CSS': siTailwindcss, 'shadcn/ui': siShadcnui,
  Express: siExpress, SQLite: siSqlite, MongoDB: siMongodb, PostgreSQL: siPostgresql, MySQL: siMysql,
  Tauri: siTauri, Capacitor: siCapacitor, Electron: siElectron, Puppeteer: siPuppeteer,
  // Stacks des projets (liste `projects`). PeerJS et BullMQ n'ont pas de logo : nom seul.
  'Node.js': siNodedotjs, Vite: siVite, Android: siAndroid, ElevenLabs: siElevenlabs, WebAuthn: siWebauthn,
  'Cloudflare Workers': siCloudflareworkers,
  n8n: siN8n, Zapier: siZapier, PHP: siPhp, Koa: siKoa, Refine: siRefine, 'Material UI': siMui,
  'Chakra UI': siChakraui, jQuery: siJquery, Figma: siFigma, Jira: siJira, Trello: siTrello, Zendesk: siZendesk,
  // Liens de contact.
  GitHub: siGithub, Gmail: siGmail,
  // Services Google cités dans le parcours : logo de la plateforme dont ils font partie.
  'Google Places': siGooglemaps, 'Google My Business': siGoogle,
};

/** Luminance relative (0 = noir, 1 = blanc) d'une couleur « RRGGBB ». */
function luminance(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Logo d'une technologie, ou null si elle n'en a pas.
 * IMPORTANT : beaucoup de marques sont noires (Rust, Express…) et disparaîtraient sur un fond sombre ;
 * isDark / isLight laissent le CSS les repeindre dans la couleur du texte selon le thème.
 * @param {string} name nom tel qu'affiché
 * @returns {{path: string, color: string, isDark: boolean, isLight: boolean} | null}
 */
export function getIcon(name) {
  const icon = ICONS[name];
  if (!icon) return null;
  const lum = luminance(icon.hex);
  return { path: icon.path, color: `#${icon.hex}`, isDark: lum < 0.06, isLight: lum > 0.5 };
}
