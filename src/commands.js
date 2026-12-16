import { SKILLS, CONTACT, CV_FILE } from './data.js';
import { getProfile, getProjects } from './content.js';
import { FONTS, FONT_NAMES } from './fonts.js';
import { LANGS, getCurrentLang, setCurrentLang, t } from './i18n.js';

// Les barres de compétences sont relatives à la technologie la plus utilisée.
const MAX_SKILL_COUNT = Math.max(...Object.values(SKILLS).flatMap(Object.values));

export const THEMES = ['neon', 'monokai', 'vert', 'ambre', 'clair'];

/** Ligne de sortie. `cmd` la rend cliquable, `url` en fait un lien. */
const line = (text, extra = {}) => ({ text, ...extra });

/** Ligne multicolore : chaque segment est un couple [texte, couleur?]. */
const parts = (segments, extra = {}) => ({ parts: segments, ...extra });

const step = (number, label, text) =>
  parts([['[OK] ', 'green'], [`${number} `, 'dim'], [label.padEnd(11), 'blue'], [text]]);

const profile = () => getProfile(getCurrentLang());
const projects = () => getProjects(getCurrentLang());

/** Fichier public (CV…) : chemin relatif à la page, pour marcher aussi sous un sous-dossier. */
const publicUrl = (file) => `${import.meta.env.BASE_URL}${file}`;

/**
 * Durée lisible depuis l'ouverture de la page (« 42 s », « 3 min 05 s »).
 * @param {number} ms temps écoulé, tel que performance.now()
 */
function formatUptime(ms) {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  return `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, '0')} s`;
}

// La stack (3 technologies) suit le titre, alignée en colonne : on voit de quoi il s'agit avant de cliquer.
const projectList = () => {
  const list = projects();
  const width = Math.max(...list.map((p) => p.title.length));
  return [
    ...list.map((p) =>
      parts([[`  ${p.id.padEnd(12)}`, 'blue'], [p.title.padEnd(width)], [`  ${p.stack.slice(0, 3).join(' · ')}`, 'dim']], { cmd: `projects ${p.id}`, tone: 'project-row' }),
    ),
    line(t().projectHint, { tone: 'dim' }),
  ];
};

function projectDetail(id) {
  const project = projects().find((p) => p.id === id);
  if (!project) return [line(t().projectNotFound(id), { tone: 'error' }), ...projectList()];
  const [goal, features, tech] = t().steps;
  return [
    { loader: t().loading(project.id) },
    line(project.title, { tone: 'title' }),
    line(project.description, { tone: 'description' }),
    ...(project.shots?.length ? [{ shots: project.shots }] : []),
    step('01/03', goal, project.goal),
    step('02/03', features, project.features),
    step('03/03', tech, project.tech),
    parts([[t().stack, 'dim'], [project.stack.join(', ')]]),
    ...(project.url ? [parts([[t().demo, 'dim'], [project.url]], { url: project.url })] : []),
    ...(project.repo ? [parts([[t().code, 'dim'], [project.repo.replace(/^https?:\/\//, '')]], { url: project.repo })] : []),
    line(t().back, { cmd: 'projects', isNav: true }),
  ];
}

const cvLines = () =>
  CV_FILE
    ? [line(t().cvReady, { tone: 'dim' }), parts([['  ↓ ', 'green'], [t().cvDownload]], { url: publicUrl(CV_FILE), download: true })]
    : [line(t().cvMissing, { tone: 'dim' }), line(t().toContact, { cmd: 'contact', isNav: true })];

// Fichiers que `ls` affiche et que `cat` sait ouvrir.
const FILES = {
  'projects/': 'projects',
  'about.txt': 'about',
  'skills.sh': 'skills',
  'contact.md': 'contact',
  'cv.pdf': 'cv',
  neofetch: 'neofetch',
  'hire-me.zip': 'sudo hire-me',
};
const FILE_COLORS = { 'projects/': 'blue', 'hire-me.zip': 'purple', 'cv.pdf': 'green' };

/**
 * Registre des commandes. Ajouter une entrée suffit : l'aide, les boutons
 * et l'autocomplétion en découlent. `run(arg, ctx)` retourne les lignes à afficher.
 * - isHidden : absente de l'aide, des boutons et de l'autocomplétion (commandes « surprise ») ;
 * - inNav : false pour la garder hors de la barre de boutons (accessible par l'aide) ;
 * - isPage : sortie qu'on peut partager par un lien (#projects/haika), voir App.jsx.
 * La description affichée vient de i18n.js (t().desc[nom]).
 */
export const COMMANDS = {
  help: {
    isPage: true,
    run: () =>
      Object.entries(COMMANDS)
        .filter(([, c]) => !c.isHidden)
        .map(([name]) => parts([[`  ${name.padEnd(12)}`, 'blue'], [t().desc[name], 'dim']], { cmd: name })),
  },
  about: {
    isPage: true,
    run: () => {
      const p = profile();
      return [
        line(p.name, { tone: 'title' }),
        line(p.role, { tone: 'dim' }),
        ...p.about.map((text) => line(text)),
        ...(p.location ? [parts([[t().location, 'blue'], [p.location]])] : []),
        ...(p.availability ? [parts([[t().availability, 'blue'], [p.availability]])] : []),
      ];
    },
  },
  projects: {
    isPage: true,
    args: () => projects().map((p) => p.id),
    run: (arg) => (arg ? projectDetail(arg) : projectList()),
  },
  skills: {
    isPage: true,
    run: () =>
      Object.entries(SKILLS).flatMap(([group, skills]) => [
        parts([['▸ ', 'purple'], [t().skillGroups[group] ?? group]]),
        ...Object.entries(skills).map(([name, count]) => ({ skill: { name, count, max: MAX_SKILL_COUNT } })),
      ]),
  },
  contact: {
    isPage: true,
    run: () => {
      const filled = CONTACT.filter((c) => c.text);
      if (!filled.length) return [line(t().contactEmpty, { tone: 'dim' })];
      return filled.map((c) => parts([[`  ${c.label.padEnd(12)}`, 'blue'], [c.text]], { url: c.url }));
    },
  },
  cv: {
    isPage: true,
    run: cvLines,
  },
  neofetch: {
    inNav: false,
    run: (_arg, { theme, font }) => {
      const neo = t().neo;
      return [
        {
          neofetch: [
            ['OS', 'PortfolioOS 1.0 (React 19)'],
            ['Shell', 'portfolio-sh'],
            ['Uptime', formatUptime(performance.now())],
            [neo.projects, String(projects().length)],
            [neo.langs, Object.keys(SKILLS.langages ?? {}).join(', ')],
            [neo.packages, neo.packagesValue(Object.values(SKILLS).flatMap(Object.keys).length)],
            [neo.screen, `${window.innerWidth}×${window.innerHeight}`],
            [neo.theme, theme],
            [neo.font, font],
            [neo.lang, getCurrentLang()],
          ],
        },
      ];
    },
  },
  ls: {
    inNav: false,
    run: () => [
      {
        files: Object.entries(FILES).map(([name, cmd]) => ({ name, cmd, color: FILE_COLORS[name] ?? '' })),
      },
    ],
  },
  config: {
    run: (_arg, { theme, font }) => [
      {
        choices: [
          { label: t().configTheme, options: THEMES.map((name) => ({ name, cmd: `theme ${name}`, isCurrent: name === theme })) },
          { label: t().configFont, options: FONT_NAMES.map((name) => ({ name, cmd: `font ${name}`, isCurrent: name === font })) },
          { label: t().configLang, options: LANGS.map((name) => ({ name, cmd: `lang ${name}`, isCurrent: name === getCurrentLang() })) },
        ],
      },
      line(t().configHint, { tone: 'dim' }),
    ],
  },
  theme: {
    inNav: false,
    args: () => THEMES,
    run: (arg, { theme, setTheme }) => {
      // Sans argument : passe au thème suivant, pratique au clic.
      const next = arg || THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
      if (!THEMES.includes(next)) return [line(t().themeUnknown(next), { tone: 'error' })];
      setTheme(next);
      return [line(t().themeIs(next))];
    },
  },
  font: {
    inNav: false,
    args: () => FONT_NAMES,
    run: (arg, { font, setFont }) => {
      // Sans argument : la liste, pour comparer. Chaque nom est cliquable pour l'essayer.
      if (!arg) {
        return [
          ...FONT_NAMES.map((name) =>
            parts(
              [[name === font ? '● ' : '  ', 'green'], [name.padEnd(11), 'blue'], [FONTS[name].note[getCurrentLang()], 'dim']],
              { cmd: `font ${name}` },
            ),
          ),
          line(t().fontTry, { tone: 'dim' }),
        ];
      }
      if (!FONTS[arg]) return [line(t().fontUnknown(arg), { tone: 'error' }), line(t().seeFont, { cmd: 'font', isNav: true })];
      setFont(arg);
      return [line(t().fontIs(arg, FONTS[arg].family.replace(' Variable', '')))];
    },
  },
  lang: {
    inNav: false,
    args: () => LANGS,
    run: (arg, { setLang }) => {
      // Sans argument : bascule vers l'autre langue.
      const next = arg || LANGS[(LANGS.indexOf(getCurrentLang()) + 1) % LANGS.length];
      if (!LANGS.includes(next)) return [line(t().langUnknown(next), { tone: 'error' })];
      // IMPORTANT : on bascule tout de suite la langue du module pour que la réponse soit déjà dans la nouvelle.
      setCurrentLang(next);
      setLang(next);
      return [line(t().langIs)];
    },
  },
  clear: {
    run: (_arg, { clear }) => {
      clear();
      return [];
    },
  },

  // --- Commandes cachées : réponses de shell pour les curieux qui testent. ---
  sudo: {
    isHidden: true,
    run: (arg) =>
      arg === 'hire-me'
        ? [line(t().hired, { tone: 'title' }), line(t().toContact, { cmd: 'contact', isNav: true })]
        : [line(t().sudoDenied, { tone: 'error' })],
  },
  cd: {
    isHidden: true,
    run: (arg) => {
      const dir = arg.replace(/\/+$/, '');
      if (['', '~', '.', '..', '/'].includes(dir)) return [line(t().cdRoot, { tone: 'dim' })];
      if (dir === 'projects') return projectList();
      const [root, id] = dir.split('/');
      if (root === 'projects' && id) return projectDetail(id);
      return [line(t().cdUnknown(arg), { tone: 'error' })];
    },
  },
  cat: {
    isHidden: true,
    run: (arg, ctx) => {
      if (!arg) return [line(t().catUsage, { tone: 'dim' })];
      const target = FILES[arg];
      if (!target || target.endsWith('/')) return [line(t().catUnknown(arg), { tone: 'error' })];
      return execute(target, ctx);
    },
  },
  whoami: { isHidden: true, run: () => [line(profile().name)] },
  pwd: { isHidden: true, run: () => [line(`/home/${profile().user}/portfolio`)] },
  echo: { isHidden: true, run: (arg) => [line(arg)] },
  exit: { isHidden: true, run: () => [line(t().exit, { tone: 'dim' })] },
  rm: { isHidden: true, run: () => [line(t().rm, { tone: 'error' })] },
};
COMMANDS.logout = COMMANDS.exit;

/** Noms des commandes montrées en boutons, dans l'ordre du registre. */
export const NAV_COMMANDS = Object.keys(COMMANDS).filter((name) => !COMMANDS[name].isHidden && COMMANDS[name].inNav !== false);

/**
 * Exécute une saisie et retourne les lignes de sortie.
 * @param {string} input
 * @param {{theme: string, setTheme: Function, font: string, setFont: Function, setLang: Function, clear: Function}} ctx
 */
export function execute(input, ctx) {
  const [name, ...rest] = input.trim().toLowerCase().split(/\s+/);
  // IMPORTANT : hasOwn évite que « constructor » ou « toString » passent pour des commandes.
  if (!Object.hasOwn(COMMANDS, name)) {
    return [line(t().unknownCommand(name), { tone: 'error' }), line(t().seeHelp, { cmd: 'help', isNav: true })];
  }
  return COMMANDS[name].run(rest.join(' '), ctx);
}

/**
 * Propositions de complétion pour la saisie en cours (commande puis argument).
 * @param {string} input
 * @returns {string[]} saisies complètes possibles
 */
export function complete(input) {
  const value = input.toLowerCase().trimStart();
  if (!value) return [];
  const [name, arg] = value.split(/\s+/);
  if (arg === undefined) {
    return Object.keys(COMMANDS).filter((c) => !COMMANDS[c].isHidden && c.startsWith(name));
  }
  const options = Object.hasOwn(COMMANDS, name) ? COMMANDS[name].args?.() ?? [] : [];
  return options.filter((o) => o.startsWith(arg)).map((o) => `${name} ${o}`);
}
