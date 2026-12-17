import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { PROFILE, PROJECTS, CONTACT, SKILLS } from './src/data.js';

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
    image: image,
    address: { '@type': 'PostalAddress', addressLocality: PROFILE.location.split(',')[0].trim(), addressCountry: 'MG' },
    // Technos des projets, des plus pratiquées aux moins : ce que Google peut associer au nom.
    knowsAbout: Object.values(SKILLS).flatMap((group) => Object.entries(group))
      .sort((a, b) => b[1] - a[1]).map(([name]) => name),
  };
  const head = `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    ${siteUrl ? `<link rel="canonical" href="${escapeHtml(siteUrl)}" />` : ''}
    <link rel="manifest" href="./manifest.webmanifest" />
    <link rel="apple-touch-icon" href="./icons/apple-touch-icon.png" />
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

/**
 * Fichiers statiques produits au build, à côté de index.html :
 * - projects/<id>/index.html : une page par projet, pour le partage. IMPORTANT : le site vit dans le #
 *   (#projects/haika), que LinkedIn ou WhatsApp ignorent ; un lien /projects/haika/ leur donne le titre,
 *   la description et l'image du projet (public/og/<id>.png, voir scripts/make-og.mjs), puis envoie le
 *   visiteur vers #projects/haika. Redirection en JavaScript seulement : les robots d'aperçu ne
 *   l'exécutent pas et lisent donc les balises de CETTE page, pas celles de l'accueil.
 * - 404.html : GitHub Pages la sert pour toute adresse inconnue ; elle renvoie vers le terminal avec la
 *   commande tirée du chemin (/tranokala/about → #about), qui l'ouvre ou répond « commande inconnue ».
 * - sitemap.xml (seulement si l'adresse du site est connue : il la faut absolue). Pas de robots.txt :
 *   Google ne le lit qu'à la racine du domaine, jamais dans le sous-dossier /tranokala/ ; le sitemap se
 *   déclare donc dans Google Search Console.
 * - manifest.webmanifest et sw.js : le site s'installe comme une appli et reste lisible hors ligne.
 * @param {string} siteUrl adresse publique du site, avec « / » final, ou chaîne vide
 */
function portfolioFiles(siteUrl) {
  const basePath = siteUrl ? new URL(siteUrl).pathname : '/';
  return {
    name: 'portfolio-files',
    apply: 'build',
    generateBundle(_options, bundle) {
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });

      for (const project of PROJECTS) emit(`projects/${project.id}/index.html`, projectPage(project, siteUrl));

      emit('404.html', `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>${escapeHtml(PROFILE.name)}</title>
<meta name="robots" content="noindex">
<script>
  // /tranokala/projects/haika → /tranokala/#projects/haika : le terminal lance la commande correspondante.
  var base = ${JSON.stringify(basePath)};
  var rest = location.pathname.indexOf(base) === 0 ? location.pathname.slice(base.length) : location.pathname.slice(1);
  rest = rest.replace(/\\/?index\\.html$/, '').replace(/\\/+$/, '');
  location.replace(base + (rest ? '#' + rest : '') );
</script></head>
<body style="background:#07070b;color:#d6d6e0;font-family:monospace"><p><a href="${escapeHtml(basePath)}" style="color:#6cb6ff">${escapeHtml(PROFILE.name)} — portfolio</a></p></body></html>
`);

      if (siteUrl) {
        const urls = [siteUrl, ...PROJECTS.map((p) => `${siteUrl}projects/${p.id}/`)];
        emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n')}
</urlset>
`);
      }

      const [firstName] = PROFILE.name.split(' ').slice(1);
      emit('manifest.webmanifest', JSON.stringify({
        name: `${PROFILE.name} — portfolio`,
        short_name: firstName ?? 'Portfolio',
        description: PROFILE.role,
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#07070b',
        theme_color: '#07070b',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      }, null, 2));

      // Pré-cache : la page et son code d'entrée (JS + CSS), de quoi rouvrir le site hors ligne.
      // Le reste (polices, captures, CV) se met en cache au fil de la visite.
      const entryFiles = Object.values(bundle)
        .filter((file) => (file.type === 'chunk' && file.isEntry) || file.fileName.endsWith('.css'))
        .map((file) => file.fileName);
      const version = entryFiles.join('|');
      emit('sw.js', serviceWorker(['./', ...entryFiles.map((f) => `./${f}`)], version));
    },
  };
}

/** Page de partage d'un projet : balises d'aperçu, résumé lisible, puis redirection vers le terminal. */
function projectPage(project, siteUrl) {
  const [name, kind = ''] = project.title.split(' — ');
  const title = `${name}${kind ? ` — ${kind}` : ''} · ${PROFILE.name.split(' ').slice(1).join(' ')}`;
  const description = `${project.goal} ${project.description}`;
  const target = `../../#projects/${project.id}`;
  const pageUrl = siteUrl ? `${siteUrl}projects/${project.id}/` : '';
  const image = `${siteUrl || '../../'}og/${project.id}.png`;
  const work = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name,
    description: project.description,
    keywords: project.stack.join(', '),
    author: { '@type': 'Person', name: PROFILE.name, ...(siteUrl ? { url: siteUrl } : {}) },
    ...(project.url ? { url: project.url } : {}),
    ...(project.repo ? { codeRepository: project.repo } : {}),
  };
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  ${pageUrl ? `<link rel="canonical" href="${escapeHtml(pageUrl)}" />` : ''}
  <meta name="theme-color" content="#07070b" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(image)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  ${pageUrl ? `<meta property="og:url" content="${escapeHtml(pageUrl)}" />` : ''}
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify(work).replace(/</g, '\\u003c')}</script>
  <script>location.replace(${JSON.stringify(target)});</script>
</head>
<body style="background:#07070b;color:#d6d6e0;font-family:monospace;padding:2em;max-width:72ch">
  <h1>${escapeHtml(name)}</h1>
  ${kind ? `<p>${escapeHtml(kind)}</p>` : ''}
  <p>${escapeHtml(project.description)}</p>
  <p>${escapeHtml(project.stack.join(' · '))}</p>
  <p><a href="${escapeHtml(target)}" style="color:#6cb6ff">→ voir le projet dans le portfolio de ${escapeHtml(PROFILE.name)}</a></p>
</body>
</html>
`;
}

/**
 * Service worker du mode hors ligne.
 * IMPORTANT : la page (navigation) passe d'abord par le réseau, le cache ne sert que sans connexion :
 * un visiteur voit toujours la dernière version publiée, jamais un site figé. Les fichiers du build ont
 * un nom qui change à chaque version : on les sert depuis le cache sans risque. Les autres requêtes du
 * même site (captures, polices, CV) : cache d'abord, mis à jour en arrière-plan. Les autres sites
 * (Koto, formulaire, statistiques) ne sont jamais interceptés.
 * @param {string[]} precache adresses relatives à mettre en cache à l'installation
 * @param {string} version change à chaque build : nouveau cache, l'ancien est supprimé
 */
function serviceWorker(precache, version) {
  return `// Généré par vite.config.js (portfolioFiles) : ne pas modifier à la main.
const CACHE = 'portfolio-' + ${JSON.stringify(version.replace(/[^\w.-]+/g, '-'))};
const PRECACHE = ${JSON.stringify(precache)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('portfolio-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Seule la page d'accueil est gardée : les pages de partage (projects/…) ne doivent pas la remplacer.
          const isHome = new URL(request.url).pathname === new URL(self.registration.scope).pathname;
          if (response.ok && isHome) caches.open(CACHE).then((cache) => cache.put('./', response.clone()));
          return response;
        })
        .catch(() => caches.match('./', { ignoreSearch: true }).then((cached) => cached || Response.error())),
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') cache.put(request, response.clone());
        return response;
      });
      // Hors ligne avec une copie en cache : l'échec du réseau est sans importance.
      if (cached) {
        network.catch(() => {});
        return cached;
      }
      return network;
    })),
  );
});
`;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, 'VITE_');
  const siteUrl = env.VITE_SITE_URL ? env.VITE_SITE_URL.replace(/\/?$/, '/') : '';
  // Pas de compteur en développement : tes propres rechargements fausseraient les chiffres.
  const statsUrl = mode === 'production' ? (env.VITE_STATS_URL ?? '') : '';
  return {
    plugins: [react(), portfolioMeta(siteUrl, statsUrl), portfolioFiles(siteUrl)],
    // IMPORTANT : chemins relatifs, pour que le build marche aussi sous un sous-dossier (GitHub Pages).
    base: './',
  };
});
