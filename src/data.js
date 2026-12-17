// Tout le contenu du site est ici : c'est le seul fichier à modifier pour le personnaliser.
// Rédigé à partir des README et manifestes des projets de F:\ et du CV (décembre 2026).

export const PROFILE = {
  user: 'miranto',
  name: 'RANDRIAMAMPIANINA Miranto Harison',
  role: 'Développeur full-stack & automatisation — web, desktop et mobile',
  // Phrase de l'écran d'accueil : ce que je fais, en mots simples, pour qui ne lira que ça.
  pitch: 'J’automatise les tâches répétitives et je crée des applications web, desktop et mobile, de A à Z.',
  // Laissé vide, une ligne n'apparaît pas dans `about`.
  location: 'Antsirabe, Madagascar',
  availability: 'télétravail uniquement',
  languages: 'malgache (langue maternelle), français (B2), anglais (B1)',
  // Les loisirs sont racontés dans `about` : pas de ligne « Loisirs : » en double.
  hobbies: '',
  // Délai de réponse annoncé près du formulaire et dans le panneau « statut ». Vide = non affiché.
  responseTime: 'réponse sous 24 h',
  // « Ce que je peux faire pour vous » (page contact) : en mots simples, chaque service tiré du CV.
  services: [
    'Automatiser une tâche répétitive : workflows Power Automate ou n8n, scripts, liaisons entre vos outils.',
    'Créer une application web sur mesure : outil interne, CRM, tableau de bord.',
    'Développer une application de bureau (Tauri) ou mobile (Capacitor).',
    'Brancher l’IA dans vos outils : agents vocaux, API ChatGPT.',
  ],
  // IMPORTANT : ton volontairement chaleureux et un peu joueur ; chaque ligne reste un fait vérifiable du CV.
  about: [
    'Salut, moi c’est Miranto 👋 Développeur full-stack à Antsirabe, sur les Hautes Terres de Madagascar.',
    'Ma passion : repérer une tâche répétitive et la transformer en workflow qui tourne tout seul. Power Automate, n8n, des API et des webhooks : les humains s’occupent du reste.',
    'J’aime aussi construire des applis de A à Z : React et TypeScript à l’avant, Node.js ou Go à l’arrière, Tauri pour le bureau, Capacitor pour le mobile.',
    'Chez Eufonie depuis 2024, j’ai fait décrocher le téléphone à des agents vocaux IA, fait discuter Teams avec Slack et appris à des robots à lire Google Maps.',
    'Le soir, je code pour le plaisir : un contrôle parental qui n’espionne pas, un lecteur de musique malgache, un jeu de naufragés en pixel art…',
    'Loin du clavier : une grille de sudoku, des parties en ligne avec les copains de la fac, et du basket pour se dégourdir les jambes.',
    'Le petit maki en haut ? C’est Koto, mon collègue. Il lit beaucoup, il dort plus encore.',
    'Un process à automatiser, une idée à lancer ? Écris-moi, je réponds vite ☕',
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

// IMPORTANT : outils pratiqués surtout en entreprise (voir EXPERIENCE), hors des projets de F:\.
// Pas de nombre de projets à leur donner : `skills` les liste sans barre, sous les compteurs.
export const TOOLS = {
  'low-code & intégration': ['Power Automate', 'n8n', 'Zapier', 'Dynamics 365', 'Dataverse', 'API ChatGPT'],
  'autres technos': ['PHP', 'Koa', 'Refine', 'Material UI', 'Chakra UI', 'Playwright', 'PyQt', 'jQuery', 'MySQL', 'Oracle', 'NeDB'],
  'design & gestion': ['Figma', 'Adobe XD', 'Balsamiq', 'Jira', 'Trello', 'Zendesk'],
};

// Parcours professionnel, du plus récent au plus ancien (repris du CV). Textes anglais : data.en.js.
// icon : pictogramme pixel art du métier dans l'en-tête (clé de pixelIcons.js) ; stack : outils du poste, avec leur logo s'il existe (icons.js).
export const EXPERIENCE = [
  {
    id: 'voice-ai',
    period: 'mars 2026 – auj.',
    company: 'Eufonie · Antsirabe',
    title: 'Développeur d’agents vocaux IA',
    icon: 'mic',
    stack: ['Prompts', 'Outils IA', 'API REST', 'E-mail & SMS'],
    points: [
      'Agents vocaux IA sur une plateforme française spécialisée : configuration, conception et optimisation des prompts, outils IA, intégration d’API externes, tests vocaux.',
      'Appels en débordement et messages d’accueil automatisés : qualification des demandes, puis transmission par e-mail ou SMS selon le CRM de chaque entreprise.',
      'Résultats : 95 % de conformité des agents en production, +30 à 45 % de taux de décroché.',
    ],
  },
  {
    id: 'n8n',
    period: 'déc. 2025 – auj.',
    company: 'Eufonie · Antsirabe',
    title: 'Développeur n8n',
    icon: 'flow',
    stack: ['n8n', 'Microsoft Teams', 'Slack', 'Webhooks', 'OAuth'],
    points: [
      'Intégration n8n qui relaie les messages entre Microsoft Teams et Slack : bots, scopes, permissions et workflows de synchronisation.',
      'Après Power Automate, première mise en œuvre de n8n : API, webhooks, authentification, flux inter-applications.',
    ],
  },
  {
    id: 'power-platform',
    period: 'sept. 2024 – auj.',
    company: 'Eufonie · Antsirabe',
    title: 'Développeur web — Power Platform',
    icon: 'puzzle',
    stack: ['React', 'Dynamics 365', 'Dataverse', 'Power Automate', 'API ChatGPT', 'Google Places'],
    points: [
      'Interfaces CRM en React pour la gestion des appels et des leads, sur Dynamics 365 (Model-Driven Apps) et Dataverse.',
      'Workflows Power Automate (ingestion de CSV, normalisation, orchestration) et enrichissement par API : Sirene, Google Places, Pages Jaunes, LinkedIn.',
      'API ChatGPT pour générer des comptes rendus d’appels et analyser la performance, en temps réel et en batch.',
    ],
  },
  {
    id: 'scraping',
    period: 'sept. 2024 – auj.',
    company: 'Eufonie, client EFFILOCAL · Antsirabe',
    title: 'Développeur web — scraping',
    icon: 'spider',
    stack: ['TypeScript', 'React', 'Refine', 'Express', 'Puppeteer', 'BullMQ', 'Google My Business'],
    points: [
      'Applications de scraping évolutives (données Google My Business), front-end React et Refine.',
      'Services TypeScript / Express orchestrant Puppeteer et des files BullMQ : scraping → file → traitement → API → interface, avec reprises et gestion du volume.',
    ],
  },
  {
    id: 'qa',
    period: 'févr. 2024 – sept. 2024',
    company: 'Eufonie, client Zen Garden Apps · télétravail',
    title: 'Testeur QA',
    icon: 'gamepad',
    stack: ['Jeux mobiles', 'Jira', 'AppLovin'],
    points: [
      'Tests de jeux mobiles selon des spécifications détaillées, suivi des bugs dans Jira, modération via AppLovin, benchmarks concurrentiels.',
    ],
  },
];

export const EDUCATION = [
  { id: 'master', icon: 'cap', period: 'déc. 2023', school: 'Université ASJA, Antsirabe', title: 'Master en génie logiciel', note: 'mention Bien' },
  { id: 'iot', icon: 'antenna', period: 'avr. 2023', school: 'Internet Society, chapitre Madagascar', title: 'Formation Internet des objets (IoT)', note: '' },
  { id: 'licence', icon: 'cap', period: 'déc. 2021', school: 'Université ASJA, Antsirabe', title: 'Licence en développement d’applications', note: 'mention Bien' },
];

// url = démo en ligne, repo = code source (GitHub…). Vides = pas de lien affiché.
// impact (facultatif) = le résultat concret, en une phrase (« 3 h de saisie économisées par jour »).
// Affiché en vert juste sous la description ; vide = pas de ligne. Les 3 premiers projets sont aussi
// montrés en cartes sur l'écran d'accueil : mettre en tête ceux qu'on veut voir en premier.
// Champs de liste (commande projects) :
// - category : games | web | desktop | automation, l'intertitre sous lequel le projet est rangé ;
// - period (facultatif) : texte libre affiché après le type, ex. « 2025 » ou « 2024 – 2025 » ;
// - isOngoing (facultatif) : étiquette « en cours », si le projet n'a pas de démo en ligne.
// L'étiquette de statut se déduit des liens : démo (url) → en ligne, dépôt (repo) → open source, sinon privé.
export const PROJECTS = [
  {
    id: 'tranokala',
    category: 'web',
    // Ce site lui-même : listé, mais jamais « à la une » ni en carte d'accueil (le visiteur est déjà dessus).
    isSelf: true,
    title: 'Tranokala — ce portfolio',
    description:
      'Le site que tu es en train de visiter : un portfolio en forme de terminal, avec des boutons pour qui ne tape pas de commandes, des baobabs en art ASCII générés, un maki pixel art nommé Koto et un formulaire de contact.',
    goal: 'Présenter mon travail de façon simple pour tous, et ludique pour les curieux.',
    features: 'Commandes et boutons, captures de projets, thèmes et polices, français et anglais, formulaire de contact, chat avec Koto.',
    tech: 'React 19 et Vite, art ASCII procédural, Cloudflare Worker pour le chat, déploiement GitHub Pages.',
    stack: ['React', 'Vite', 'JavaScript', 'Cloudflare Workers'],
    url: '',
    repo: 'https://github.com/mirantoharison/tranokala',
    shots: [
      { file: 'tranokala/01-accueil.webp', caption: 'écran d’accueil' },
      { file: 'tranokala/02-projet.webp', caption: 'fiche d’un projet' },
      { file: 'tranokala/03-competences.webp', caption: 'compétences' },
      { file: 'tranokala/04-contact.webp', caption: 'contact et formulaire' },
      { file: 'tranokala/05-theme-clair.webp', caption: 'thème clair' },
    ],
  },
  {
    id: 'kingrail',
    category: 'games',
    title: 'Kingrail — jeu de plateau ferroviaire',
    description:
      'Kingrail est un jeu de plateau ferroviaire de 2 à 4 joueurs, sur une carte générée à chaque partie. On prend le contrôle des gares, on construit des voies à péage, on gère son argent entre événements, contrats de livraison et train fantôme, contre l’IA ou en ligne entre amis.',
    goal: 'Un jeu de plateau complet, jouable seul contre l’IA ou à plusieurs en ligne.',
    features: 'Carte générée, IA, multijoueur pair à pair par code, tutoriel guidé, musique synthétisée, application Android.',
    tech: 'JavaScript sans framework, moteur de règles séparé, PeerJS (WebRTC), Web Audio, Capacitor pour Android.',
    stack: ['JavaScript', 'PeerJS', 'Capacitor', 'Android'],
    url: 'https://mirantoharison.github.io/kingrail/',
    // Jeu jouable dans le navigateur : bouton « jouer » en tête de la fiche.
    isGame: true,
    repo: 'https://github.com/mirantoharison/kingrail',
    // Vignette des cartes de l'accueil : la carte du réseau, plus parlante que l'écran d'accueil sombre.
    cover: { file: 'kingrail/04-en-route.webp', position: '50% 42%' },
    shots: [
      { file: 'kingrail/01-accueil.webp', caption: 'écran d’accueil' },
      { file: 'kingrail/02-preparation.webp', caption: 'préparation de la partie' },
      { file: 'kingrail/03-carte.webp', caption: 'fiche du joueur sur la carte' },
      { file: 'kingrail/04-en-route.webp', caption: 'en route vers la destination' },
    ],
  },
  {
    id: 'seaquest',
    category: 'games',
    title: 'Sea Quest — jeu de gestion en pixel art',
    description:
      'Sea Quest est un jeu de gestion en pixel art : des naufragés rebâtissent une ville, puis lèvent une flotte et une armée. Batailles terrestres et navales, histoire en 35 chapitres et 8 actes, le tout dans un seul fichier HTML jouable hors ligne.',
    goal: 'Un jeu idle : des naufragés rebâtissent une ville, une flotte et une armée.',
    features: 'Construction, chaînes de production, batailles terrestres et navales, histoire en chapitres.',
    tech: 'Un seul fichier HTML en JavaScript sans framework, empaqueté pour Android avec Capacitor.',
    stack: ['JavaScript', 'Capacitor', 'pixel art'],
    url: 'https://mirantoharison.github.io/seaquest-beta/',
    // Jeu jouable dans le navigateur : bouton « jouer » en tête de la fiche.
    isGame: true,
    repo: 'https://github.com/mirantoharison/seaquest-beta',
    cover: { file: 'seaquest/03-world-map.webp', position: '50% 38%' },
    shots: [
      { file: 'seaquest/01-town.webp', caption: 'ville' },
      { file: 'seaquest/02-battle.webp', caption: 'combat' },
      { file: 'seaquest/03-world-map.webp', caption: 'carte du monde' },
      { file: 'seaquest/04-story.webp', caption: 'récit' },
      { file: 'seaquest/05-war-list.webp', caption: 'liste des guerres' },
      { file: 'seaquest/06-armee.webp', caption: 'armée' },
    ],
  },
  {
    id: 'seuranta',
    category: 'desktop',
    title: 'Seuranta — contrôle parental transparent pour Windows',
    description:
      'Seuranta limite le temps d’écran d’un enfant sous Windows sans l’espionner : seule l’application au premier plan est mesurée, jamais l’écran ni les frappes. Les parents fixent quotas et horaires, et l’enfant voit exactement ce qu’ils voient.',
    goal: 'Limiter le temps d’écran d’un enfant sans l’espionner.',
    features: 'Temps par application, limites fixées par les parents, l’enfant voit ce que voient ses parents.',
    tech: 'Serveur et agent en Go, SQLite sans cgo, application Tauri + React, WebAuthn.',
    stack: ['Go', 'Tauri', 'React', 'SQLite'],
    url: '',
    repo: 'https://github.com/mirantoharison/seuranta',
    shots: [
      { file: 'seuranta/01-parent-overview.webp', caption: 'vue parent' },
      { file: 'seuranta/02-parent-limits.webp', caption: 'limites d’utilisation' },
      { file: 'seuranta/03-child-home.webp', caption: 'accueil enfant' },
      { file: 'seuranta/04-mobile.webp', caption: 'version mobile' },
    ],
  },
  {
    id: 'haika',
    category: 'web',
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
    id: 'baridi',
    category: 'desktop',
    title: 'Baridi — contrôle des ventilateurs pour portables ASUS',
    description:
      'Baridi pilote les ventilateurs d’un portable ASUS sous Windows, là où l’outil d’origine ne fonctionnait plus. Un contrôleur Go, installable en service Windows, expose une API locale ; une interface React dans une coque Tauri affiche la température et l’état des ventilateurs.',
    goal: 'Reprendre la main sur les ventilateurs quand l’outil du constructeur fait défaut.',
    features: 'Température du processeur, deux ventilateurs, processeur et carte graphique, service Windows.',
    tech: 'Contrôleur Go (API locale, service Windows), interface React + shadcn/ui dans Tauri.',
    stack: ['Go', 'Tauri', 'React'],
    url: '',
    repo: 'https://github.com/mirantoharison/baridi',
    shots: [{ file: 'baridi/01-info.webp', caption: 'page Info : températures et ventilateurs' }],
  },
  {
    id: 'zarao',
    category: 'desktop',
    title: 'Zarao — lecteur de médias malagasy',
    description:
      'Zarao est un lecteur audio et vidéo pensé pour le public malagasy. Il lit presque tous les formats, convertit à la volée les autres, et offre bibliothèque, listes de lecture, égaliseur, paroles synchronisées et sous-titres.',
    goal: 'Lire et organiser des médias audio et vidéo malagasy sur ordinateur.',
    features: 'Bibliothèque, transcodage, raccourcis personnalisables, interface traduite.',
    tech: 'Tauri 2 + React, backend Express et SQLite embarqué, ffmpeg allégé sous LGPL.',
    stack: ['Tauri', 'React', 'Express', 'ffmpeg'],
    url: '',
    repo: 'https://github.com/mirantoharison/zarao',
    shots: [
      { file: 'zarao/01-lecteur.webp', caption: 'lecteur' },
      { file: 'zarao/02-transcodage.webp', caption: 'transcodage' },
      { file: 'zarao/03-raccourcis.webp', caption: 'raccourcis clavier' },
    ],
  },
  {
    id: 'nemo',
    category: 'automation',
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
    id: 'kinga',
    category: 'web',
    title: 'Kinga — application de covoiturage',
    description:
      'Kinga est une application mobile de covoiturage : le conducteur publie son trajet, les passagers le trouvent sur une carte et réservent leur place. Paiements, avis et messagerie en temps réel complètent le parcours.',
    goal: 'Proposer et réserver des trajets entre particuliers.',
    features: 'Trajets sur carte, réservations, paiements, avis, messagerie en temps réel.',
    tech: 'App React empaquetée pour Android (Capacitor) ; API Bun/Express, Prisma, PostgreSQL, Socket.io, Docker.',
    stack: ['React', 'Capacitor', 'PostgreSQL', 'Socket.io'],
    url: '',
    repo: 'https://github.com/mirantoharison/kinga',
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
    id: 'scrapers',
    category: 'automation',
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
    id: 'kalamita',
    category: 'automation',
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
];

// Une entrée sans `text` n'est pas affichée ; pour l'email, url = 'mailto:adresse'.
// IMPORTANT : pas de téléphone ici. Une page publique se fait aspirer par les robots ; le numéro reste dans le CV.
// icon : nom du logo (icons.js / brandLogos.js) ; canCopy : bouton « copier » à côté (l'e-mail se recopie souvent).
// IMPORTANT : text reste l'adresse exacte (sans « https://www. »), pour qu'on puisse la retaper telle quelle.
export const CONTACT = [
  { label: 'email', icon: 'Gmail', text: 'mirantohrs@gmail.com', url: 'mailto:mirantohrs@gmail.com', canCopy: true },
  { label: 'github', icon: 'GitHub', text: 'github.com/mirantoharison', url: 'https://github.com/mirantoharison' },
  { label: 'linkedin', icon: 'LinkedIn', text: 'linkedin.com/in/miranto-harison-40a6b6231', url: 'https://www.linkedin.com/in/miranto-harison-40a6b6231' },
];

// PDF déposé dans public/. Vide = la commande `cv` l'annonce comme bientôt disponible.
export const CV_FILE = 'CV_Miranto_Randriamampianina_FR.pdf';
// Version anglaise, PDF fourni tel quel. Vide = le site anglais propose le CV français.
export const CV_FILE_EN = 'CV_Miranto_Randriamampianina_EN.pdf';
// IMPORTANT : à mettre à jour avec le PDF (affiché par `cv`, rien ne le recalcule).
export const CV_INFO = { pages: 2, sizeKb: 297 };
export const CV_INFO_EN = { pages: 2, sizeKb: 295 };

// Témoignages (clients, collègues, managers), affichés dans `about` et sur l'écran d'accueil.
// IMPORTANT : seulement de vrais avis, avec l'accord de la personne. Liste vide = rien n'est affiché.
// Forme : { quote: 'Le texte, tel quel.', author: 'Prénom Nom', role: 'Poste, entreprise' }
export const TESTIMONIALS = [];

// Méthode de travail (commande `method`), dans l'ordre d'un projet. Texte anglais : data.en.js (METHOD_EN).
// icon : pictogramme pixel art de l'étape (clé de pixelIcons.js).
export const METHOD = [
  {
    id: 'understand',
    icon: 'bubble',
    title: 'Comprendre avant de coder',
    text: 'Tout commence par un échange, écrit ou en visio, pour cerner le vrai besoin : quelle tâche vous fait perdre du temps, qui utilisera l’outil au quotidien, et à quoi on reconnaîtra que ça marche. Je pose beaucoup de questions, y compris les plus simples, parce qu’un malentendu coûte bien plus cher une fois le code écrit. Je reformule ensuite le tout en une page claire : le problème, ce qui sera fait, ce qui ne le sera pas. Vous la validez, et on part sur une base commune.',
  },
  {
    id: 'simplest',
    icon: 'puzzle',
    title: 'Proposer la solution la plus simple',
    text: 'Un workflow n8n ou Power Automate règle parfois en deux jours ce qu’une application mettrait deux mois à faire. Je compare les options et je propose la plus légère qui répond vraiment au besoin, en expliquant ce qu’elle implique : délai estimé, outils utilisés, coût de maintenance, limites. Si une application sur mesure s’impose, je choisis des technologies éprouvées que d’autres développeurs sauront reprendre. Pas de technologie choisie pour faire joli.',
  },
  {
    id: 'iterate',
    icon: 'flow',
    title: 'Avancer par petites livraisons',
    text: 'Plutôt qu’un grand tunnel de plusieurs semaines, je livre tôt une première version utilisable, même modeste, puis je l’améliore par étapes courtes. À chaque étape, vous la testez sur vos vrais cas, avec vos vraies données, et vous me dites ce qui manque ou ce qui gêne. On corrige la trajectoire tant que c’est facile, et les priorités peuvent évoluer en chemin. Vous voyez le projet avancer, au lieu de le découvrir d’un bloc à la fin.',
  },
  {
    id: 'reachable',
    icon: 'clock',
    title: 'Rester joignable et transparent',
    text: 'En télétravail, la communication fait partie du travail. Je réponds sous 24 h, je fais un point d’avancement régulier sur ce qui est fait, ce qui vient et ce qui bloque, et je préviens dès qu’un obstacle apparaît plutôt qu’au dernier moment. Le code est versionné avec un historique lisible : vous savez toujours où en est le projet. Si je me trompe, je le dis et je propose une solution.',
  },
  {
    id: 'handover',
    icon: 'folder',
    title: 'Livrer quelque chose qui vous appartient',
    text: 'Un projet n’est pas fini quand le code tourne sur ma machine. Je livre le code source, une documentation claire (installation, utilisation, points d’attention) et une passation pour que vous, ou un autre développeur, puissiez reprendre la main sans dépendre de moi. Les accès et les comptes restent à votre nom. Après la livraison, je reste disponible pour les ajustements et les évolutions.',
  },
];
