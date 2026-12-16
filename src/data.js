// Tout le contenu du site est ici : c'est le seul fichier à modifier pour le personnaliser.
// Rédigé à partir des README et manifestes des projets de F:\ (décembre 2026).

export const PROFILE = {
  user: 'miranto',
  name: 'RANDRIAMAMPIANINA Miranto Harison',
  role: 'Développeur full-stack — web, desktop et mobile',
  // À COMPLÉTER : laissé vide, la ligne n'apparaît pas dans `about` ni dans `neofetch`.
  location: '', // ex. 'Antananarivo, Madagascar — télétravail possible'
  availability: '', // ex. 'Disponible : CDI ou missions freelance'
  about: [
    'Je conçois des applications complètes, de l’interface jusqu’à la base de données.',
    'Web en React et TypeScript, desktop en Tauri, mobile avec Capacitor.',
    'Côté serveur : Node.js, Go, SQLite et PostgreSQL.',
    'Projets de bout en bout : agents vocaux IA, CRM, automatisation, covoiturage, jeu.',
    'Ce que je préfère : automatiser le répétitif avec des outils simples à faire tourner.',
  ],
};

// Mot affiché dans la grande bannière (lettres A à Z seulement).
export const BANNER = 'MIRANTO';

// IMPORTANT : nombre de projets de F:\ qui utilisent chaque technologie (comptés depuis leurs
// package.json, go.mod, Cargo.toml et fichiers source), pas une note d'auto-évaluation.
export const SKILLS = {
  langages: { JavaScript: 17, TypeScript: 13, Python: 6, Rust: 4, Go: 3 },
  frontend: { React: 12, 'Tailwind CSS': 11, 'shadcn/ui': 10 },
  backend: { Express: 11, SQLite: 8, MongoDB: 3, PostgreSQL: 2 },
  'desktop & mobile': { Tauri: 4, Capacitor: 4, Electron: 2 },
  automatisation: { Puppeteer: 4, BullMQ: 2 },
};

// url = démo en ligne, repo = code source (GitHub…). Vides = pas de lien affiché.
export const PROJECTS = [
  {
    id: 'nemo',
    title: 'Nemo — plateforme d’agents vocaux IA',
    description:
      'Nemo permet de créer des agents vocaux IA qui tiennent une vraie conversation téléphonique. Chaque agent a son modèle de langage, ses outils et ses connaissances ; la plateforme gère autour les campagnes d’appels, les enregistrements et la facturation par crédits.',
    goal: 'Faire tenir des conversations téléphoniques par des agents vocaux IA.',
    features: 'Agents, outils, bases de connaissances, campagnes d’appels, enregistrements, crédits Stripe.',
    tech: 'API Node.js/Express, SQLite et PostgreSQL, voix ElevenLabs, client React, application Tauri.',
    stack: ['Node.js', 'React', 'SQLite', 'Tauri', 'ElevenLabs'],
    url: '',
    repo: '',
    shots: [
      { file: 'nemo/01-accueil.webp', caption: 'accueil de l’espace de travail' },
      { file: 'nemo/02-nouvel-agent.webp', caption: 'création d’un agent vocal' },
      { file: 'nemo/03-outils.webp', caption: 'bibliothèque d’outils' },
      { file: 'nemo/04-llm.webp', caption: 'réglages du modèle de langage' },
      { file: 'nemo/05-tts.webp', caption: 'réglages de la synthèse vocale' },
      { file: 'nemo/06-integrations.webp', caption: 'documentation de l’API publique' },
    ],
  },
  {
    id: 'haika',
    title: 'Haika — CRM de prospection téléphonique',
    description:
      'Haika est un CRM pour les équipes de prospection téléphonique. Chaque agent travaille depuis sa file d’appels et ses rappels, du premier contact au rendez-vous, avec imports Excel, rôles, journal d’audit et double authentification.',
    goal: 'Organiser la prospection par téléphone d’une équipe.',
    features: 'File d’appels, rappels, prospects, opportunités, campagnes, agenda, imports Excel.',
    tech: 'React + TanStack Query, Express et SQLite ; passkeys, double authentification, OAuth.',
    stack: ['React', 'Express', 'SQLite', 'WebAuthn'],
    url: '',
    repo: '',
    shots: [
      { file: 'haika/01-fiche-appel.webp', caption: 'fiche d’appel' },
      { file: 'haika/02-opportunites.webp', caption: 'opportunités en cours' },
      { file: 'haika/03-detail-opportunite.webp', caption: 'détail d’une opportunité' },
      { file: 'haika/04-prospects.webp', caption: 'prospects importés' },
      { file: 'haika/05-simulateur.webp', caption: 'simulateur d’entraînement' },
      { file: 'haika/06-agenda.webp', caption: 'agenda de l’agent' },
      { file: 'haika/07-comptes.webp', caption: 'comptes entreprises' },
      { file: 'haika/08-accueil.webp', caption: 'accueil de l’agent' },
    ],
  },
  {
    id: 'kalamita',
    title: 'Kalamita — plateforme d’automatisation',
    description:
      'Kalamita pilote un navigateur à la place de l’utilisateur. On assemble sélecteurs, actions et liens en campagnes, exécutées en file d’attente, puis on exporte les données récoltées en Excel ou en CSV.',
    goal: 'Automatiser des tâches répétitives dans le navigateur.',
    features: 'Campagnes, sélecteurs, files d’attente, exports Excel et CSV.',
    tech: 'API Express en TypeScript, Puppeteer et Playwright, BullMQ, front React, app Electron.',
    stack: ['TypeScript', 'Puppeteer', 'BullMQ', 'React'],
    url: '',
    repo: '',
    shots: [
      { file: 'kalamita/01-tableau-de-bord.webp', caption: 'tableau de bord' },
      { file: 'kalamita/02-liens.webp', caption: 'liens à scraper' },
      { file: 'kalamita/03-selecteurs.webp', caption: 'sélecteurs' },
      { file: 'kalamita/04-nouvelle-action.webp', caption: 'création d’une action' },
      { file: 'kalamita/05-nouveau-selecteur.webp', caption: 'création d’un sélecteur' },
      { file: 'kalamita/06-actions.webp', caption: 'actions enregistrées' },
      { file: 'kalamita/07-file.webp', caption: 'file d’attente' },
      { file: 'kalamita/08-reglages.webp', caption: 'réglages du projet' },
    ],
  },
  {
    id: 'kinga',
    title: 'Kinga — application de covoiturage',
    description:
      'Kinga est une application mobile de covoiturage : le conducteur publie son trajet, les passagers le trouvent sur une carte et réservent leur place. Paiements, avis et messagerie en temps réel complètent le parcours.',
    goal: 'Proposer et réserver des trajets entre particuliers.',
    features: 'Trajets sur carte, réservations, paiements, avis, messagerie en temps réel.',
    tech: 'App React empaquetée pour Android (Capacitor) ; API Bun/Express, Prisma, PostgreSQL, Socket.io, Docker.',
    stack: ['React', 'Capacitor', 'PostgreSQL', 'Socket.io'],
    url: '',
    repo: '',
    shots: [
      { file: 'kinga/01-accueil.webp', caption: 'accueil' },
      { file: 'kinga/02-recherche.webp', caption: 'recherche d’un trajet' },
      { file: 'kinga/03-detail-trajet.webp', caption: 'détail d’un trajet' },
      { file: 'kinga/04-publier.webp', caption: 'publication d’un trajet' },
      { file: 'kinga/05-messages.webp', caption: 'messages' },
      { file: 'kinga/06-notifications.webp', caption: 'notifications' },
      { file: 'kinga/07-avis.webp', caption: 'avis' },
      { file: 'kinga/08-profil.webp', caption: 'profil' },
    ],
  },
  {
    id: 'seuranta',
    title: 'Seuranta — contrôle parental transparent pour Windows',
    description:
      'Seuranta limite le temps d’écran d’un enfant sous Windows sans l’espionner : seule l’application au premier plan est mesurée, jamais l’écran ni les frappes. Les parents fixent quotas et horaires, et l’enfant voit exactement ce qu’ils voient.',
    goal: 'Limiter le temps d’écran d’un enfant sans l’espionner.',
    features: 'Temps par application, limites fixées par les parents, l’enfant voit ce que voient ses parents.',
    tech: 'Serveur et agent en Go, SQLite sans cgo, application Tauri + React, WebAuthn.',
    stack: ['Go', 'Tauri', 'React', 'SQLite'],
    url: '',
    repo: '',
    shots: [
      { file: 'seuranta/01-parent-overview.webp', caption: 'vue parent' },
      { file: 'seuranta/02-parent-limits.webp', caption: 'limites d’utilisation' },
      { file: 'seuranta/03-child-home.webp', caption: 'accueil enfant' },
      { file: 'seuranta/04-mobile.webp', caption: 'version mobile' },
    ],
  },
  {
    id: 'zarao',
    title: 'Zarao — lecteur de médias malagasy',
    description:
      'Zarao est un lecteur audio et vidéo pensé pour le public malagasy. Il lit presque tous les formats, convertit à la volée les autres, et offre bibliothèque, listes de lecture, égaliseur, paroles synchronisées et sous-titres.',
    goal: 'Lire et organiser des médias audio et vidéo malagasy sur ordinateur.',
    features: 'Bibliothèque, transcodage, raccourcis personnalisables, interface traduite.',
    tech: 'Tauri 2 + React, backend Express et SQLite embarqué, ffmpeg allégé sous LGPL.',
    stack: ['Tauri', 'React', 'Express', 'ffmpeg'],
    url: '',
    repo: '',
    shots: [
      { file: 'zarao/01-lecteur.webp', caption: 'lecteur' },
      { file: 'zarao/02-transcodage.webp', caption: 'transcodage' },
      { file: 'zarao/03-raccourcis.webp', caption: 'raccourcis clavier' },
    ],
  },
  {
    id: 'scrapers',
    title: 'Scrapers Google Maps et data.gouv',
    description:
      'Trois outils en ligne de commande pour constituer des bases d’entreprises : avis Google Maps, API « Recherche d’entreprises » de data.gouv.fr et classeur Excel final. Ils tiennent de gros volumes grâce à SQLite et aux exports en streaming.',
    goal: 'Collecter des avis et des données d’entreprises en masse.',
    features: 'Avis Google Maps, API Recherche d’entreprises, export Excel en deux feuilles.',
    tech: 'Node.js en fichiers uniques, Puppeteer, SQLite (better-sqlite3), export NDJSON en streaming.',
    stack: ['Node.js', 'Puppeteer', 'SQLite', 'ExcelJS'],
    url: '',
    repo: '',
  },
  {
    id: 'seaquest',
    title: 'Sea Quest — jeu de gestion en pixel art',
    description:
      'Sea Quest est un jeu de gestion en pixel art : des naufragés rebâtissent une ville, puis lèvent une flotte et une armée. Batailles terrestres et navales, histoire en 22 chapitres, le tout dans un seul fichier HTML jouable hors ligne.',
    goal: 'Un jeu idle : des naufragés rebâtissent une ville, une flotte et une armée.',
    features: 'Construction, chaînes de production, batailles terrestres et navales, histoire en chapitres.',
    tech: 'Un seul fichier HTML en JavaScript sans framework, empaqueté pour Android avec Capacitor.',
    stack: ['JavaScript', 'Capacitor', 'pixel art'],
    url: '',
    repo: '',
    shots: [
      { file: 'seaquest/01-town.webp', caption: 'ville' },
      { file: 'seaquest/02-battle.webp', caption: 'combat' },
      { file: 'seaquest/03-world-map.webp', caption: 'carte du monde' },
      { file: 'seaquest/04-story.webp', caption: 'récit' },
      { file: 'seaquest/05-war-list.webp', caption: 'liste des guerres' },
      { file: 'seaquest/06-armee.webp', caption: 'armée' },
    ],
  },
];

// À COMPLÉTER. Une entrée sans `text` n'est pas affichée ; pour l'email, url = 'mailto:adresse'.
export const CONTACT = [
  { label: 'email', text: '', url: '' },
  { label: 'github', text: '', url: '' },
  { label: 'linkedin', text: '', url: '' },
];

// À COMPLÉTER : déposer le PDF dans public/ (ex. public/cv.pdf) puis mettre 'cv.pdf' ici.
// Vide = la commande `cv` l'annonce comme bientôt disponible.
export const CV_FILE = '';
