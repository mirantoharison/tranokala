// Textes de l'interface, en français (langue source) et en anglais.
// Le contenu (profil, projets, légendes) est traduit à part, dans data.en.js.

export const LANGS = ['fr', 'en'];

// IMPORTANT : langue courante au niveau du module plutôt qu'un contexte React. App la fixe à chaque
// rendu (setCurrentLang) avant ses enfants ; les composants et les commandes la lisent avec t().
// Les anciennes sorties gardent la langue dans laquelle elles ont été produites, comme un vrai historique.
let currentLang = 'fr';

/** @param {'fr'|'en'} lang */
export function setCurrentLang(lang) {
  currentLang = lang;
}

export function getCurrentLang() {
  return currentLang;
}

/** Langue proposée à un premier visiteur : français si son navigateur l'est, anglais sinon. */
export function detectLang() {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  return preferred.some((l) => l?.toLowerCase().startsWith('fr')) ? 'fr' : 'en';
}

const STRINGS = {
  fr: {
    bootSteps: ['démarrage du système…', 'profil chargé', 'projets montés', 'interface prête'],
    bootSkip: 'une touche ou un clic pour passer',
    placeholder: 'tape help',
    inputLabel: 'Saisir une commande',
    navLabel: 'Commandes',
    welcome: 'Bienvenue ! Clique sur un bouton en haut, ou tape une commande :',
    welcomeTip: 'astuce : Tab complète, ↑ rappelle la commande précédente.',
    running: 'en cours',
    loading: (id) => `chargement de ${id}`,
    projectCount: (n) => `${n} projet${n > 1 ? 's' : ''}`,
    shotsLabel: 'captures d’écran',
    shotPrev: 'capture précédente',
    shotNext: 'capture suivante',
    desc: {
      help: 'liste des commandes',
      about: 'qui je suis',
      projects: 'mes réalisations',
      skills: 'ma stack',
      contact: 'me joindre',
      cv: 'télécharger mon CV',
      neofetch: 'fiche système',
      ls: 'fichiers du portfolio',
      config: 'thème, police et langue',
      theme: 'couleurs du terminal',
      font: 'police du terminal',
      lang: 'langue : fr, en',
      clear: 'vider l’écran',
    },
    unknownCommand: (n) => `commande inconnue : ${n}`,
    seeHelp: 'voir : help',
    projectNotFound: (id) => `projet introuvable : ${id}`,
    projectHint: 'Clique sur un projet ou tape : projects <nom>',
    steps: ['objectif', 'fonctions', 'technique'],
    stack: 'stack : ',
    demo: 'démo : ',
    code: 'code : ',
    back: '← retour aux projets',
    contactEmpty: 'Coordonnées bientôt en ligne.',
    cvReady: 'CV au format PDF :',
    cvDownload: 'télécharger le CV',
    cvMissing: 'CV bientôt disponible. En attendant :',
    toContact: '→ contact',
    location: 'Localisation : ',
    availability: 'Disponibilité : ',
    themeIs: (n) => `thème : ${n}`,
    themeUnknown: (n) => `thème inconnu : ${n}`,
    fontIs: (n, family) => `police : ${n} (${family})`,
    fontUnknown: (n) => `police inconnue : ${n}`,
    fontTry: 'essaie : font <nom>',
    seeFont: 'voir : font',
    langIs: 'langue : français',
    langUnknown: (n) => `langue inconnue : ${n} (fr, en)`,
    configTheme: 'thème',
    configFont: 'police',
    configLang: 'langue',
    configHint: 'clique sur une valeur pour l’appliquer',
    hired: 'Permission accordée. Excellent choix.',
    sudoDenied: 'accès refusé (essaie : sudo hire-me)',
    // Commandes cachées, pour les curieux qui testent le shell.
    cdRoot: 'déjà à la racine du portfolio.',
    cdUnknown: (d) => `cd : ${d} : dossier introuvable (essaie : ls)`,
    catUnknown: (f) => `cat : ${f} : fichier introuvable (essaie : ls)`,
    catUsage: 'usage : cat <fichier>',
    exit: 'Impossible de quitter : la session reste ouverte tant qu’un recruteur la regarde.',
    rm: 'rm : permission refusée. Ce portfolio est en lecture seule.',
    neo: {
      projects: 'Projets', langs: 'Langages', packages: 'Paquets', packagesValue: (n) => `${n} compétences`,
      screen: 'Écran', theme: 'Thème', font: 'Police', lang: 'Langue',
    },
    skillGroups: {},
  },
  en: {
    bootSteps: ['booting system…', 'profile loaded', 'projects mounted', 'interface ready'],
    bootSkip: 'press any key or click to skip',
    placeholder: 'type help',
    inputLabel: 'Type a command',
    navLabel: 'Commands',
    welcome: 'Welcome! Click a button above, or type a command:',
    welcomeTip: 'tip: Tab completes, ↑ recalls the previous command.',
    running: 'running',
    loading: (id) => `loading ${id}`,
    projectCount: (n) => `${n} project${n > 1 ? 's' : ''}`,
    shotsLabel: 'screenshots',
    shotPrev: 'previous screenshot',
    shotNext: 'next screenshot',
    desc: {
      help: 'list of commands',
      about: 'who I am',
      projects: 'my work',
      skills: 'my stack',
      contact: 'get in touch',
      cv: 'download my resume',
      neofetch: 'system info',
      ls: 'portfolio files',
      config: 'theme, font and language',
      theme: 'terminal colors',
      font: 'terminal font',
      lang: 'language: fr, en',
      clear: 'clear the screen',
    },
    unknownCommand: (n) => `command not found: ${n}`,
    seeHelp: 'see: help',
    projectNotFound: (id) => `project not found: ${id}`,
    projectHint: 'Click a project or type: projects <name>',
    steps: ['goal', 'features', 'tech'],
    stack: 'stack: ',
    demo: 'demo: ',
    code: 'code: ',
    back: '← back to projects',
    contactEmpty: 'Contact details coming soon.',
    cvReady: 'Resume (PDF):',
    cvDownload: 'download the resume',
    cvMissing: 'Resume coming soon. In the meantime:',
    toContact: '→ contact',
    location: 'Location: ',
    availability: 'Availability: ',
    themeIs: (n) => `theme: ${n}`,
    themeUnknown: (n) => `unknown theme: ${n}`,
    fontIs: (n, family) => `font: ${n} (${family})`,
    fontUnknown: (n) => `unknown font: ${n}`,
    fontTry: 'try: font <name>',
    seeFont: 'see: font',
    langIs: 'language: English',
    langUnknown: (n) => `unknown language: ${n} (fr, en)`,
    configTheme: 'theme',
    configFont: 'font',
    configLang: 'language',
    configHint: 'click a value to apply it',
    hired: 'Permission granted. Excellent choice.',
    sudoDenied: 'access denied (try: sudo hire-me)',
    cdRoot: 'already at the portfolio root.',
    cdUnknown: (d) => `cd: ${d}: no such directory (try: ls)`,
    catUnknown: (f) => `cat: ${f}: no such file (try: ls)`,
    catUsage: 'usage: cat <file>',
    exit: 'Cannot exit: the session stays open while a recruiter is watching.',
    rm: 'rm: permission denied. This portfolio is read-only.',
    neo: {
      projects: 'Projects', langs: 'Languages', packages: 'Packages', packagesValue: (n) => `${n} skills`,
      screen: 'Screen', theme: 'Theme', font: 'Font', lang: 'Language',
    },
    // Noms des groupes de compétences (clés de SKILLS dans data.js).
    skillGroups: { langages: 'languages', automatisation: 'automation' },
  },
};

/** Textes de l'interface dans la langue courante. */
export function t() {
  return STRINGS[currentLang];
}
