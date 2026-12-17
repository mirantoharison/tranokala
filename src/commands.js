import { SKILLS, CONTACT, CV_FILE, CV_FILE_EN, CV_INFO, CV_INFO_EN, TESTIMONIALS } from './data.js';
import { getEducation, getExperience, getMethod, getProfile, getProjects, getTools } from './content.js';
import { FONTS, FONT_NAMES } from './fonts.js';
import { LANGS, getCurrentLang, setCurrentLang, t } from './i18n.js';
import { KOTO_URL } from './koto.js';

// Les barres de compétences sont relatives à la technologie la plus utilisée.
const MAX_SKILL_COUNT = Math.max(...Object.values(SKILLS).flatMap(Object.values));

export const THEMES = ['neon', 'monokai', 'vert', 'ambre', 'clair'];
// Décor de fond (baobabs, étoiles, effet CRT) : « off » pour un fond calme et uni.
export const DECORS = ['on', 'off'];

/** Ligne de sortie. `cmd` la rend cliquable, `url` en fait un lien. */
const line = (text, extra = {}) => ({ text, ...extra });

/** Ligne multicolore : chaque segment est un couple [texte, couleur?]. */
const parts = (segments, extra = {}) => ({ parts: segments, ...extra });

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

// Ordre des intertitres de la liste ; dans chaque groupe, les projets gardent l'ordre de data.js (récents d'abord).
const PROJECT_CATEGORIES = ['games', 'web', 'desktop', 'automation'];

/** Statut affiché en bout de ligne, déduit des liens : rien à tenir à jour à la main (sauf isOngoing). */
function projectStatus(p) {
  if (p.url) return 'online';
  if (p.isOngoing) return 'ongoing';
  return p.repo ? 'open' : 'private';
}

/** Toutes les technologies citées, pour le filtre et la complétion (« node.js », « pixel art »…). */
const allTechs = () => [...new Set(projects().flatMap((p) => p.stack))];

/** Projets correspondant au filtre (catégorie ou technologie, casse ignorée) et libellé du filtre ; null si rien. */
function filterProjects(filter) {
  if (PROJECT_CATEGORIES.includes(filter)) {
    return { list: projects().filter((p) => p.category === filter), label: t().projectCategories[filter] };
  }
  const tech = allTechs().find((name) => name.toLowerCase() === filter);
  return tech ? { list: projects().filter((p) => p.stack.includes(tech)), label: tech } : null;
}

/**
 * Liste des projets, rangée par catégorie, éventuellement filtrée.
 * Un seul objet `projectList` (rendu par ProjectList) : la navigation clavier et l'aperçu au survol
 * ont besoin de toute la liste, pas de lignes indépendantes.
 * @param {string} [filter] catégorie ou technologie, en minuscules
 */
function projectList(filter) {
  const all = projects();
  const { list, label } = filter ? filterProjects(filter) : { list: all, label: null };
  const groups = PROJECT_CATEGORIES.map((id) => ({
    id,
    label: t().projectCategories[id],
    rows: list.filter((p) => p.category === id).map((p) => {
      const [name, kind] = p.title.split(' — ');
      return {
        id: p.id, name, kind, period: p.period, stack: p.stack.slice(0, 3), status: projectStatus(p),
        isGame: Boolean(p.isGame && p.url), shot: p.cover ?? p.shots?.[0],
      };
    }),
  })).filter((g) => g.rows.length);
  const summary = label
    ? t().projectFiltered(list.length, label)
    : t().projectCounts({ total: all.length, playable: all.filter((p) => p.isGame && p.url).length, open: all.filter((p) => p.repo).length });
  return [
    { projectList: { groups, summary, isFiltered: Boolean(label) } },
    line(t().projectHint, { tone: 'dim' }),
    line(t().projectKeys, { tone: 'dim project-keys' }),
  ];
}

/**
 * Adresse de partage d'un projet : le dossier du site + projects/<id>/ (sans le #).
 * @param {string} id
 */
function shareUrl(id) {
  return `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}projects/${id}/`;
}

function projectDetail(id) {
  const project = projects().find((p) => p.id === id);
  if (!project) {
    // « projects react », « projects games » : un filtre plutôt qu'un projet.
    if (filterProjects(id)) return projectList(id);
    return [line(t().projectNotFound(id), { tone: 'error' }), ...projectList()];
  }
  const [goal, features, tech] = t().steps;
  const [name, kind] = project.title.split(' — ');
  // Précédent / suivant dans l'ordre de la liste : on enchaîne les fiches sans repasser par `projects`.
  const all = projects();
  const index = all.indexOf(project);
  const [prev, next] = [all[index - 1], all[index + 1]];
  const actions = [
    // Jeux : « jouer » en premier, c'est ce que le visiteur veut faire ; sinon la démo, s'il y en a une.
    ...(project.url ? [{ label: project.isGame ? t().play : t().demoOpen, url: project.url, isPrimary: true }] : []),
    ...(project.repo ? [{ label: t().codeOpen, url: project.repo }] : []),
    // Lien de partage /projects/<id>/ (page générée au build) : LinkedIn et WhatsApp y trouvent le titre
    // et l'image du projet, ce que le # de l'adresse habituelle (#projects/<id>) ne leur donne pas.
    { label: t().shareLink, copy: shareUrl(project.id) },
  ];
  return [
    { loader: t().loading(project.id) },
    { projectHead: { name, kind } },
    {
      // Texte et boutons à gauche, fiche « en bref » à droite (dessous si la place manque) : ProjectOverview.
      projectOverview: {
        description: project.description,
        impact: project.impact,
        actions,
        facts: {
          category: t().projectCategories[project.category],
          status: projectStatus(project),
          period: project.period,
          stack: project.stack,
          repo: project.repo,
        },
      },
    },
    ...(project.shots?.length ? [
      parts([[t().shotsTitle], [` (${project.shots.length}) · ${t().shotsHint}`, 'dim']], { tone: 'group-title section-gap' }),
      { shots: project.shots },
    ] : []),
    line(t().detailsTitle, { tone: 'group-title section-gap' }),
    // Trois cadres côte à côte si la place le permet (ProjectSteps), sinon les uns sous les autres.
    {
      projectSteps: [[goal, project.goal], [features, project.features], [tech, project.tech]]
        .map(([label, text], i) => ({ number: `0${i + 1}`, label, text })),
    },
    {
      isNav: true,
      // Trois places fixes : précédent à gauche, liste au milieu, suivant à droite (null = place vide).
      navRow: [
        prev ? { label: `← ${prev.title.split(' — ')[0]}`, cmd: `projects ${prev.id}`, title: t().prevProject } : null,
        { label: t().allProjects, cmd: 'projects' },
        next ? { label: `${next.title.split(' — ')[0]} →`, cmd: `projects ${next.id}`, title: t().nextProject } : null,
      ],
    },
  ];
}

/** Avis : citation puis auteur. Rien si TESTIMONIALS est vide (data.js). */
const testimonialLines = () => (TESTIMONIALS.length ? [
  line(t().testimonials, { tone: 'section-title entry-head' }),
  ...TESTIMONIALS.flatMap((item) => [
    line(`« ${item.quote} »`, { tone: 'quote' }),
    line(`— ${[item.author, item.role].filter(Boolean).join(', ')}`, { tone: 'dim quote-by' }),
  ]),
] : []);

/** Puce de liste. La classe `bullet` aligne les lignes suivantes sous le texte, pas sous la puce. */
const bullet = (text) => parts([['• ', 'green'], [text]], { tone: 'bullet' });

function experienceLines() {
  return [
    ...getExperience(getCurrentLang()).flatMap((job, i) => [
      parts([[{ pixel: job.icon }, 'job-icon'], [job.period, 'blue'], ['  ', 'gap'], [job.title, 'title']], { tone: i ? 'job-head entry-head' : 'job-head' }),
      line(job.company, { tone: 'dim' }),
      ...(job.stack?.length ? [{ tags: job.stack, tone: 'job-stack' }] : []),
      ...job.points.map(bullet),
    ]),
    line(t().toEducation, { cmd: 'education', isNav: true }),
  ];
}

function educationLines() {
  return [
    ...getEducation(getCurrentLang()).flatMap((degree, i) => [
      parts([[{ pixel: degree.icon }, 'job-icon'], [degree.period, 'blue'], ['  ', 'gap'], [degree.title, 'title']], { tone: i ? 'job-head entry-head' : 'job-head' }),
      parts([[degree.school, 'dim'], ...(degree.note ? [[` · ${degree.note}`, 'green']] : [])]),
    ]),
    line(t().toExperience, { cmd: 'experience', isNav: true }),
  ];
}

/**
 * Fiche du CV, façon `ls -l` : le fichier et son poids, un résumé pour savoir ce qu'on va lire,
 * puis deux vrais boutons (télécharger, ouvrir dans un onglet) plutôt qu'un lien perdu dans le texte.
 */
/**
 * CV dans la langue du site : le PDF anglais s'il existe, sinon le français (le site anglais
 * le signale alors dans la ligne d'infos).
 * @returns {{ file: string, info: { pages: number, sizeKb: number }, isEnglish: boolean }}
 */
function cvDoc() {
  if (getCurrentLang() === 'en' && CV_FILE_EN) return { file: CV_FILE_EN, info: CV_INFO_EN, isEnglish: true };
  return { file: CV_FILE, info: CV_INFO, isEnglish: false };
}

function cvLines() {
  if (!CV_FILE) return [line(t().cvMissing, { tone: 'dim' }), line(t().toContact, { cmd: 'contact', isNav: true })];
  const lang = getCurrentLang();
  const [job] = getExperience(lang);
  const [degree] = getEducation(lang);
  const { file, info, isEnglish } = cvDoc();
  const url = publicUrl(file);
  const row = (label, value) => parts([[`  ${label.padEnd(12)}`, 'blue'], [value]], { tone: 'kv' });
  return [
    parts([['-r--r--r--  ', 'dim cv-perm'], [file, 'green bold']], { tone: 'cv-file' }),
    line(t().cvMeta(info.pages, info.sizeKb, isEnglish), { tone: 'dim' }),
    line(t().cvSummary, { tone: 'title entry-head' }),
    row(t().cvJob, `${job.title} · ${job.company.split(' · ')[0]}`),
    row(t().cvEducation, [degree.title, degree.note].filter(Boolean).join(' · ')),
    row(t().cvLangs, profile().languages),
    {
      actions: [
        { label: `↓ ${t().cvDownload}`, url, download: file, isPrimary: true },
        { label: `↗ ${t().cvOpen}`, url },
      ],
    },
    line(t().toExperience, { cmd: 'experience', isNav: true }),
  ];
}

// Fichiers que `ls` affiche et que `cat` sait ouvrir.
const FILES = {
  'projects/': 'projects',
  'about.txt': 'about',
  'experience.log': 'experience',
  'education.txt': 'education',
  'skills.sh': 'skills',
  'contact.md': 'contact',
  'cv.pdf': 'cv',
  neofetch: 'neofetch',
  'hire-me.zip': 'sudo hire-me',
};
const FILE_COLORS = { 'projects/': 'blue', 'hire-me.zip': 'orange', 'cv.pdf': 'green' };

/**
 * Registre des commandes. Ajouter une entrée suffit : l'aide, les boutons
 * et l'autocomplétion en découlent. `run(arg, ctx)` retourne les lignes à afficher.
 * - isHidden : absente de l'aide, des boutons et de l'autocomplétion (commandes « surprise ») ;
 * - inNav : false pour la garder hors de la barre de boutons (accessible par l'aide) ;
 * - inMenu : bouton rangé dans le menu ⚙ plutôt que dans la barre (outils : aide, réglages…) ;
 * - isPage : sortie qu'on peut partager par un lien (#projects/haika), voir App.jsx.
 * La description affichée vient de i18n.js (t().desc[nom]).
 */
export const COMMANDS = {
  help: {
    isPage: true,
    inMenu: true,
    run: () =>
      Object.entries(COMMANDS)
        .filter(([, c]) => !c.isHidden)
        .map(([name]) => parts([[`  ${name.padEnd(12)}`, 'blue'], [t().desc[name], 'dim']], { cmd: name })),
  },
  about: {
    isPage: true,
    run: () => {
      const p = profile();
      // Libellé sans son « : » final : dans le cadre « en bref », la colonne fait office de séparateur.
      const label = (text) => text.replace(/\s*:\s*$/, '');
      return [
        // Texte et portrait ASCII côte à côte (le portrait au-dessus sur téléphone) : voir AboutIntro.
        { about: { name: p.name, role: p.role, paragraphs: p.about } },
        {
          facts: {
            title: t().aboutFacts,
            rows: [
              [t().location, p.location], [t().availability, p.availability],
              [t().languages, p.languages], [t().hobbies, p.hobbies],
            ].filter(([, value]) => value).map(([key, value]) => [label(key), value]),
          },
        },
        ...testimonialLines(),
        {
          actions: [
            { label: `${t().aboutToExperience} →`, cmd: 'experience', isPrimary: true },
            { label: t().homeContact, cmd: 'contact' },
            ...(CV_FILE ? [{ label: t().homeCv, url: cvDoc().file, download: cvDoc().file }] : []),
          ],
        },
      ];
    },
  },
  projects: {
    isPage: true,
    args: () => [...projects().map((p) => p.id), ...PROJECT_CATEGORIES, ...allTechs().map((name) => name.toLowerCase())],
    run: (arg) => (arg ? projectDetail(arg) : projectList()),
  },
  experience: {
    isPage: true,
    run: experienceLines,
  },
  education: {
    isPage: true,
    inNav: false,
    run: educationLines,
  },
  skills: {
    isPage: true,
    run: () => {
      // Technologies présentes dans les projets du site : seules celles-là ouvrent la liste filtrée.
      const shown = new Set(allTechs());
      return [
        line(t().skillsIntro, { tone: 'dim' }),
        {
          skillBoard: Object.entries(SKILLS).map(([group, skills]) => ({
            id: group,
            label: t().skillGroups[group] ?? group,
            skills: Object.entries(skills).map(([name, count]) => ({ name, count, hasProjects: shown.has(name) })),
          })),
          max: MAX_SKILL_COUNT,
        },
        line(t().toolsIntro, { tone: 'dim entry-head' }),
        ...getTools(getCurrentLang()).flatMap(([group, items], i) => [
          line(group, { tone: `group-title${i ? ' skill-group' : ''}` }),
          { tags: items },
        ]),
      ];
    },
  },
  // Méthode de travail : cinq étapes qui apparaissent l'une après l'autre (MethodSteps, Output.jsx).
  method: {
    isPage: true,
    run: () => [
      line(t().methodIntro, { tone: 'para' }),
      {
        methodSteps: getMethod(getCurrentLang()).map((step, i) => ({
          id: step.id, number: String(i + 1).padStart(2, '0'), icon: step.icon, title: step.title, text: step.text,
        })),
      },
    ],
  },
  contact: {
    isPage: true,
    run: () => {
      const filled = CONTACT.filter((c) => c.text);
      if (!filled.length) return [line(t().contactEmpty, { tone: 'dim' })];
      const profile = getProfile(getCurrentLang());
      const email = filled.find((c) => c.url.startsWith('mailto:'));
      return [
        line(t().contactIntro, { tone: 'contact-intro' }),
        // Ce que je propose, avant les moyens de me joindre : le visiteur sait s'il est au bon endroit.
        ...(profile.services?.length ? [
          line(t().services, { tone: 'section-title' }),
          ...profile.services.map(bullet),
        ] : []),
        ...filled.map((c, i) => ({ contact: c, tone: i ? '' : 'entry-head' })),
        line([t().contactWhere(profile.location, profile.availability), profile.responseTime].filter(Boolean).join(' · '), { tone: 'dim entry-head' }),
        {
          actions: [
            ...(email ? [{ label: t().contactWrite, url: email.url, isPrimary: true }] : []),
            ...(CV_FILE ? [{ label: `${t().cvDownload} cv`, url: cvDoc().file, download: cvDoc().file }] : []),
          ],
        },
        { contactForm: true },
      ];
    },
  },
  cv: {
    isPage: true,
    run: cvLines,
  },
  neofetch: {
    inMenu: true,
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
  koto: {
    // Ouvre la discussion : App bascule la saisie vers Koto jusqu'à `exit`.
    // Pas de bouton tant que le Worker n'est pas branché (la commande reste dans l'aide).
    inNav: Boolean(KOTO_URL),
    run: (_arg, { startChat }) => {
      if (!KOTO_URL) return [line(t().kotoOff, { tone: 'dim' })];
      startChat();
      return [
        parts([['koto › ', 'green bold'], [t().kotoHello]]),
        line(t().kotoHint, { tone: 'dim' }),
        // Questions toutes prêtes : un clic les envoie à Koto (la saisie est déjà en mode discussion).
        ...t().kotoIdeas.map((idea) => parts([['  › ', 'green'], [idea, 'blue']], { cmd: idea, isNav: true })),
      ];
    },
  },
  config: {
    inMenu: true,
    run: (_arg, { theme, font, decor }) => [
      {
        choices: [
          { label: t().configTheme, options: THEMES.map((name) => ({ name, cmd: `theme ${name}`, isCurrent: name === theme })) },
          { label: t().configFont, options: FONT_NAMES.map((name) => ({ name, cmd: `font ${name}`, isCurrent: name === font })) },
          { label: t().configLang, options: LANGS.map((name) => ({ name, cmd: `lang ${name}`, isCurrent: name === getCurrentLang() })) },
          { label: t().configDecor, options: DECORS.map((name) => ({ name, cmd: `decor ${name}`, isCurrent: name === decor })) },
        ],
      },
      line(t().configHint, { tone: 'dim' }),
    ],
  },
  decor: {
    inNav: false,
    args: () => DECORS,
    run: (arg, { decor, setDecor }) => {
      // Sans argument : bascule, pratique au clic.
      const next = arg || (decor === 'on' ? 'off' : 'on');
      if (!DECORS.includes(next)) return [line(t().decorUnknown(next), { tone: 'error' })];
      setDecor(next);
      return [line(t().decorIs(next))];
    },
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
    inMenu: true,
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
  // Écran d'accueil : qui, quoi, où, et les trois actions qu'un visiteur pressé cherche.
  whoami: {
    isHidden: true,
    run: () => {
      const p = profile();
      return [
        line(p.name, { tone: 'title' }),
        line(p.role, { tone: 'dim' }),
        line(p.pitch, { tone: 'para home-pitch' }),
        line(t().homeWhere(p.location, p.availability), { tone: 'dim' }),
        {
          actions: [
            { label: t().homeProjects, cmd: 'projects', isPrimary: true },
            ...(CV_FILE ? [{ label: t().homeCv, url: cvDoc().file, download: cvDoc().file }] : []),
            { label: t().homeContact, cmd: 'contact' },
          ],
        },
        // Les preuves tout de suite : 3 projets en cartes (capture + objectif), un clic pour le détail.
        line(t().homeRecent, { tone: 'section-title entry-head' }),
        {
          projectCards: projects().filter((pr) => !pr.isSelf).slice(0, 3).map((pr) => ({
            id: pr.id, title: pr.title, goal: pr.goal, stack: pr.stack.slice(0, 3), isGame: Boolean(pr.isGame && pr.url),
            // `cover` : vignette choisie et son cadrage ; à défaut, la première capture, cadrée en haut.
            shot: pr.cover ?? pr.shots?.[0],
          })),
        },
        line(t().homeAllProjects, { cmd: 'projects', isNav: true }),
        ...testimonialLines(),
      ];
    },
  },
  pwd: { isHidden: true, run: () => [line(`/home/${profile().user}/portfolio`)] },
  echo: { isHidden: true, run: (arg) => [line(arg)] },
  exit: { isHidden: true, run: () => [line(t().exit, { tone: 'dim' })] },
  rm: { isHidden: true, run: () => [line(t().rm, { tone: 'error' })] },
  // Commandes tapées depuis l'arrivée, numérotées comme dans bash ; chacune se relance d'un clic.
  history: {
    isHidden: true,
    run: (_arg, { history = [] } = {}) => {
      if (!history.length) return [line(t().historyEmpty, { tone: 'dim' })];
      return history.map((command, i) => line(`${String(i + 1).padStart(4)}  ${command}`, { cmd: command }));
    },
  },
  // Heure de Miranto (Antsirabe) et celle du visiteur : utile pour savoir quand il répondra.
  date: {
    isHidden: true,
    run: () => {
      const locale = getCurrentLang() === 'en' ? 'en-GB' : 'fr-FR';
      const format = (timeZone) => new Date().toLocaleString(locale, {
        weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', ...(timeZone ? { timeZone } : {}),
      });
      return [line(t().dateHere(format('Indian/Antananarivo'))), line(t().dateYou(format()), { tone: 'dim' })];
    },
  },
  ping: {
    isHidden: true,
    run: (arg) => {
      const host = arg || profile().user;
      return [
        line(`PING ${host}: 56 data bytes`),
        ...[1, 2, 3].map((n) => line(t().pingReply(host, n), { tone: 'dim' })),
        line(t().pingDone, { tone: 'green' }),
        line(t().toContact, { cmd: 'contact', isNav: true }),
      ];
    },
  },
  // Le classique « comment on sort de vim ? » : :q, :q!, :wq en sortent tous.
  vim: { isHidden: true, run: () => [line(t().vimIn, { tone: 'title' }), line(t().vimHint, { tone: 'dim' })] },
  ':q': { isHidden: true, run: () => [line(t().vimOut, { tone: 'green' })] },
  // Pluie de caractères verts quelques secondes, dans la sortie (composant MatrixRain).
  matrix: { isHidden: true, run: () => [{ matrix: true }, line(t().matrixBye, { tone: 'dim' })] },
};
COMMANDS.vi = COMMANDS.vim;
COMMANDS.nano = COMMANDS.vim;
COMMANDS.emacs = COMMANDS.vim;
COMMANDS[':q!'] = COMMANDS[':q'];
COMMANDS[':wq'] = COMMANDS[':q'];
COMMANDS[':x'] = COMMANDS[':q'];
COMMANDS.logout = COMMANDS.exit;

/** Noms des commandes montrées en boutons, dans l'ordre du registre. */
export const NAV_COMMANDS = Object.keys(COMMANDS).filter(
  (name) => !COMMANDS[name].isHidden && COMMANDS[name].inNav !== false && !COMMANDS[name].inMenu,
);
/** Commandes « outils », rangées dans le menu ⚙ pour ne pas encombrer la barre d'un visiteur non technique. */
export const MENU_COMMANDS = Object.keys(COMMANDS).filter((name) => COMMANDS[name].inMenu);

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
