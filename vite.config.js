import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { PROFILE, PROJECTS, CONTACT } from './src/data.js';

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Injecte dans index.html, à partir de data.js (seule source du contenu) :
 * - titre, description et balises Open Graph / Twitter : l'aperçu quand on partage le lien
 *   sur LinkedIn ou WhatsApp, qui n'exécutent pas le JavaScript ;
 * - données structurées schema.org (Person) pour les moteurs de recherche ;
 * - un résumé HTML dans <noscript>, lisible sans JavaScript.
 * IMPORTANT : og:image doit être une URL absolue pour la plupart des réseaux ; elle l'est dès que
 * VITE_SITE_URL est défini (fichier .env), sinon on retombe sur un chemin relatif.
 * - le compteur de visites GoatCounter, seulement si VITE_STATS_URL est défini.
 * @param {string} siteUrl adresse publique du site, avec « / » final, ou chaîne vide
 * @param {string} statsUrl adresse de comptage GoatCounter (https://<code>.goatcounter.com/count), ou chaîne vide
 */
function portfolioMeta(siteUrl, statsUrl) {
  const title = `${PROFILE.name} — ${PROFILE.role}`;
  const description = `${PROFILE.about[0]} ${PROJECTS.length} projets : ${PROJECTS.map((p) => p.title.split(' — ')[0]).join(', ')}.`;
  const image = `${siteUrl}og.png`;
  const links = CONTACT.filter((c) => c.url && !c.url.startsWith('mailto:')).map((c) => c.url);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    jobTitle: PROFILE.role,
    description: PROFILE.about.join(' '),
    ...(siteUrl ? { url: siteUrl } : {}),
    ...(links.length ? { sameAs: links } : {}),
  };
  const head = `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    ${siteUrl ? `<meta property="og:url" content="${escapeHtml(siteUrl)}" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>
    ${statsUrl ? `<script data-goatcounter="${escapeHtml(statsUrl)}" async src="https://gc.zgo.at/count.js"></script>` : ''}`;
  const noscript = `
    <noscript>
      <h1>${escapeHtml(PROFILE.name)}</h1>
      <p>${escapeHtml(PROFILE.role)}</p>
      ${PROFILE.about.map((t) => `<p>${escapeHtml(t)}</p>`).join('\n      ')}
      <h2>Projets</h2>
      <ul>
        ${PROJECTS.map((p) => `<li><strong>${escapeHtml(p.title)}</strong> — ${escapeHtml(p.description)}</li>`).join('\n        ')}
      </ul>
    </noscript>`;
  return {
    name: 'portfolio-meta',
    transformIndexHtml(html) {
      return html.replace(/<title>.*?<\/title>/, head).replace('<div id="root"></div>', `<div id="root"></div>${noscript}`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, 'VITE_');
  const siteUrl = env.VITE_SITE_URL ? env.VITE_SITE_URL.replace(/\/?$/, '/') : '';
  // Pas de compteur en développement : tes propres rechargements fausseraient les chiffres.
  const statsUrl = mode === 'production' ? (env.VITE_STATS_URL ?? '') : '';
  return {
    plugins: [react(), portfolioMeta(siteUrl, statsUrl)],
    // IMPORTANT : chemins relatifs, pour que le build marche aussi sous un sous-dossier (GitHub Pages).
    base: './',
  };
});
