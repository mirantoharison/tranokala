import { useEffect, useRef, useState } from 'react';
import { COMMANDS, DECORS, MENU_COMMANDS, NAV_COMMANDS, THEMES, execute, complete } from './commands.js';
import { FONT_NAMES, fontStack } from './fonts.js';
import { LANGS, detectLang, setCurrentLang, t } from './i18n.js';
import { PROFILE } from './data.js';
import Banner from './Banner.jsx';
import Backdrop from './Backdrop.jsx';
import SidePanels from './SidePanels.jsx';
import { ChatPrompt, Entry, PixelIcon, Prompt } from './Output.jsx';
import { KOTO_OPEN_EVENT, KOTO_URL, KotoError, announceBusy, askKoto } from './koto.js';
import { Bar, Status, WIDE_BAR_CELLS, useProgress } from './progress.jsx';

// Court exprès : un recruteur pressé ne doit pas attendre. Sauté sur téléphone et aux visites suivantes.
const BOOT_MS = 900;
// Pourcentage d'apparition de chaque étape (les textes sont dans i18n.js).
const BOOT_AT = [0, 30, 60, 90];

// IMPORTANT : on n'enregistre que les choix explicites (commandes `theme`, `font`, `lang`). Enregistrer la
// valeur par défaut la figerait chez chaque visiteur et masquerait tout futur changement de défaut.
const THEME_KEY = 'theme-choice';
const FONT_KEY = 'font-choice';
const DECOR_KEY = 'decor-choice';
const LANG_KEY = 'lang-choice';
// Présent dès la première visite terminée : les suivantes sautent l'animation de démarrage.
const VISITED_KEY = 'has-visited';

// Raccourcis sous l'accueil ; projets, CV et contact y sont déjà en gros boutons.
const WELCOME_SHORTCUTS = ['about', 'experience', 'skills', ...(KOTO_URL ? ['koto'] : [])];
// Durée visée pour « taper » une commande cliquée, quelle que soit sa longueur (bornée par lettre).
const TYPING_MS = 280;

/** Le système demande-t-il de réduire les animations ? */
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Icône pixel art (pixelIcons.js) de chaque bouton du haut et du menu ⚙ : on reconnaît le bouton sans lire.
const NAV_ICONS = {
  about: 'person', projects: 'folder', experience: 'briefcase', method: 'flow', skills: 'chip', contact: 'envelope', cv: 'document',
  koto: 'bubble', help: 'question', neofetch: 'monitor', config: 'sliders', clear: 'trash',
};
// Mots qui ferment la discussion avec Koto, comme on quitte un programme dans un shell.
// Mots qui quittent Koto. IMPORTANT : on accepte aussi les au revoir naturels, pour que personne ne reste
// coincé faute de connaître « exit ». Comparés après normalisation (voir isChatExit).
const CHAT_EXIT_WORDS = [
  'exit', 'quit', 'q', 'bye', 'goodbye', 'bye bye', 'see you', 'stop', 'close',
  'quitter', 'sortir', 'au revoir', 'aurevoir', 'salut', 'ciao', 'a plus', 'a plus tard', 'merci bye', 'merci au revoir',
];

/**
 * Le message demande-t-il de quitter Koto ? Insensible à la casse, aux accents et à la ponctuation
 * finale (« Au revoir ! », « À plus. », « bye 👋 » comptent aussi).
 * @param {string} message
 */
function isChatExit(message) {
  const plain = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
  return CHAT_EXIT_WORDS.includes(plain);
}

// localStorage peut être bloqué (navigation privée stricte) : un réglage ne doit pas faire planter le site.
function readChoice(key, options, fallback = options[0]) {
  try {
    const saved = localStorage.getItem(key);
    return options.includes(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

function saveChoice(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch { /* voir readChoice */ }
}

function hasVisited() {
  try {
    return localStorage.getItem(VISITED_KEY) === '1';
  } catch {
    return false;
  }
}

/** Pas d'animation de démarrage sur téléphone : l'écran est petit et le visiteur souvent pressé. */
function isSmallScreen() {
  return window.matchMedia('(max-width: 500px), (pointer: coarse)').matches;
}

/**
 * Commande décrite par l'adresse (#projects/haika → « projects haika »), ou null.
 * Seules les commandes « page » (isPage) sont acceptées : un lien ne doit pas pouvoir changer
 * le thème ni vider l'écran d'un visiteur.
 */
function commandFromHash() {
  const command = decodeURIComponent(window.location.hash.slice(1)).split('/').filter(Boolean).join(' ');
  const name = command.split(' ')[0];
  return Object.hasOwn(COMMANDS, name) && COMMANDS[name].isPage ? command : null;
}

/**
 * Descend le journal jusqu'à la fin de la dernière sortie, sans jamais dépasser son début.
 * IMPORTANT : une sortie plus haute que l'écran (l'accueil sur mobile) se lit ainsi depuis
 * sa première ligne au lieu de s'ouvrir sur sa fin.
 * @param {HTMLElement} main zone qui défile
 * @param {HTMLElement} log journal des commandes, une sortie par enfant
 */
function scrollToLatest(main, log) {
  const last = log.lastElementChild;
  const lastTop = last ? last.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 8 : Infinity;
  main.scrollTop = Math.min(main.scrollHeight, Math.max(0, lastTop));
}

export default function App() {
  const [theme, setTheme] = useState(() => readChoice(THEME_KEY, THEMES));
  const [font, setFont] = useState(() => readChoice(FONT_KEY, FONT_NAMES));
  const [decor, setDecor] = useState(() => readChoice(DECOR_KEY, DECORS));
  const [lang, setLang] = useState(() => readChoice(LANG_KEY, LANGS, detectLang()));
  const [entries, setEntries] = useState([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(null);
  const [isReturning] = useState(() => hasVisited() || isSmallScreen());
  const [bootPercent, finishBoot] = useProgress(BOOT_MS, isReturning);
  const nextId = useRef(0);
  // Animation « commande tapée » d'un bouton cliqué (runClicked) : minuterie en cours, et état pour
  // masquer l'autocomplétion pendant qu'elle s'écrit.
  const typingTimer = useRef(null);
  const [isTyping, setIsTyping] = useState(false);
  const runRef = useRef(null);
  const inputRef = useRef(null);
  const mainRef = useRef(null);
  const logRef = useRef(null);
  // Collé en bas : le journal suit la fin de la dernière sortie. Voir useEffect « suivi du bas ».
  const isPinned = useRef(true);
  const hasWelcomed = useRef(false);
  const isBooting = bootPercent < 100;
  // Discussion avec Koto : l'historique part avec chaque question (le Worker ne garde rien).
  const [isChatting, setIsChatting] = useState(false);
  const [isKotoBusy, setIsKotoBusy] = useState(false);
  const chatMessages = useRef([]);
  const chatAbort = useRef(null);

  // IMPORTANT : avant tout rendu d'enfant, pour que t() et le contenu lisent la bonne langue.
  setCurrentLang(lang);

  function chooseTheme(name) {
    setTheme(name);
    saveChoice(THEME_KEY, name);
  }

  function chooseFont(name) {
    setFont(name);
    saveChoice(FONT_KEY, name);
  }

  function chooseDecor(name) {
    setDecor(name);
    saveChoice(DECOR_KEY, name);
  }

  function chooseLang(name) {
    setLang(name);
    saveChoice(LANG_KEY, name);
  }

  /**
   * Exécute une commande et ajoute sa sortie au journal.
   * @param {string} command
   * @param {{isWelcome?: boolean, fromHistory?: boolean}} [options]
   *   fromHistory : lancée par le bouton retour du navigateur ; l'adresse est déjà la bonne.
   */
  // Mis à jour à chaque rendu : voir runClicked.
  runRef.current = (command) => run(command);

  function run(command, { fromHistory = false, ...extra } = {}) {
    // Toute autre commande (bouton du menu, lien cliqué dans une réponse) quitte la discussion :
    // sinon la saisie suivante partirait encore vers Koto.
    if (command.trim().toLowerCase() !== 'koto') {
      chatAbort.current?.abort();
      setIsChatting(false);
    }
    let isCleared = false;
    const ctx = {
      theme, setTheme: chooseTheme, font, setFont: chooseFont, setLang: chooseLang, decor, setDecor: chooseDecor,
      clear: () => { isCleared = true; },
      history,
      startChat: () => { chatMessages.current = []; setIsChatting(true); },
    };
    const output = execute(command, ctx);
    if (extra.isWelcome) output.push(...welcomeLines());
    const id = nextId.current++;
    setEntries((prev) => (isCleared ? [] : [...prev, { id, command, output, ...extra }]));

    // Lien partageable : #projects/haika. pushState ne déclenche pas popstate, donc pas de boucle.
    const name = command.trim().toLowerCase().split(/\s+/)[0];
    if (!fromHistory && !extra.isWelcome && Object.hasOwn(COMMANDS, name) && COMMANDS[name].isPage) {
      const hash = `#${command.trim().toLowerCase().split(/\s+/).join('/')}`;
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    }
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font', fontStack(font));
  }, [font]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!isBooting) return undefined;
    window.addEventListener('keydown', finishBoot);
    window.addEventListener('pointerdown', finishBoot);
    return () => {
      window.removeEventListener('keydown', finishBoot);
      window.removeEventListener('pointerdown', finishBoot);
    };
  }, [isBooting]);

  useEffect(() => {
    if (isBooting || hasWelcomed.current) return;
    hasWelcomed.current = true;
    saveChoice(VISITED_KEY, '1');
    run('whoami', { isWelcome: true });
    // Arrivée par un lien partagé : on affiche directement la page demandée, sous l'accueil.
    const linked = commandFromHash();
    if (linked) run(linked, { fromHistory: true });
    else if (window.location.hash.length > 1) {
      // Adresse inconnue (lien cassé, renvoyé ici par 404.html) : on le dit, et on propose la liste des pages.
      const asked = decodeURIComponent(window.location.hash.slice(1));
      const id = nextId.current++;
      setEntries((prev) => [...prev, {
        id,
        command: asked.split('/').filter(Boolean).join(' '),
        output: [{ text: t().pageNotFound(asked), tone: 'error' }, { text: t().pageNotFoundHint, cmd: 'help', isNav: true }],
      }]);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [isBooting]);

  // Suivi du bas : comme un terminal, l'écran descend jusqu'à la fin de la dernière sortie.
  // IMPORTANT : une sortie grandit encore après son affichage (barre de chargement, captures d'écran qui
  // arrivent, réponse de Koto mot à mot) : un ResizeObserver redescend à chaque changement de taille.
  // Si le visiteur remonte lui-même pour relire, on le laisse ; une nouvelle commande le recolle en bas.
  useEffect(() => {
    const main = mainRef.current;
    const log = logRef.current;
    const toBottom = () => { if (isPinned.current) scrollToLatest(main, log); };
    const onScroll = () => { isPinned.current = main.scrollHeight - main.scrollTop - main.clientHeight < 48; };
    const observer = new ResizeObserver(toBottom);
    observer.observe(log);
    main.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      main.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Nouvelle commande (ou nouvelle question à Koto) : on se recolle en bas.
  useEffect(() => {
    isPinned.current = true;
    scrollToLatest(mainRef.current, logRef.current);
  }, [entries.length]);

  // Boutons précédent / suivant du navigateur : on rejoue la page de l'adresse.
  useEffect(() => {
    function onPopState() {
      const linked = commandFromHash();
      if (linked) run(linked, { fromHistory: true });
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  });

  function submit(raw) {
    const command = raw.trim();
    setInput('');
    setHistoryIndex(null);
    if (!command) return;
    setHistory((h) => [...h, command]);
    if (isChatting) chat(command);
    else run(command);
  }

  /**
   * Bouton cliqué (barre du haut, menu ⚙, panneaux latéraux) : c'est toujours une commande, même pendant
   * une discussion avec Koto. IMPORTANT : passer par submit() l'aurait envoyée à Koto comme une question
   * (« clear » partait au LLM au lieu d'effacer l'écran) ; run() quitte d'ailleurs la discussion.
   * @param {string} command
   */
  function runClicked(command) {
    clearTimeout(typingTimer.current);
    const finish = () => {
      setIsTyping(false);
      setInput('');
      setHistoryIndex(null);
      setHistory((h) => [...h, command]);
      // runRef : la version de run() du dernier rendu, pas celle capturée au moment du clic.
      runRef.current(command);
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    // La commande s'écrit lettre par lettre dans l'invite (~0,3 s en tout), comme tapée au clavier.
    setIsTyping(true);
    const stepMs = Math.max(18, Math.min(40, TYPING_MS / command.length));
    let typed = 0;
    const tick = () => {
      typed += 1;
      setInput(command.slice(0, typed));
      typingTimer.current = typed < command.length ? setTimeout(tick, stepMs) : setTimeout(finish, 110);
    };
    tick();
  }

  /** Ferme la discussion (et coupe une réponse en cours), retour au shell. */
  function endChat(command) {
    chatAbort.current?.abort();
    setIsChatting(false);
    const id = nextId.current++;
    setEntries((prev) => [...prev, { id, command, isChat: true, output: [{ text: t().kotoBye, tone: 'dim' }] }]);
  }

  /**
   * Envoie une question à Koto ; sa réponse s'écrit dans le journal au fil de l'eau.
   * IMPORTANT : une seule réponse à la fois ; une nouvelle question pendant qu'il écrit est ignorée
   * plutôt que de mélanger deux flux dans le même historique.
   */
  async function chat(question) {
    if (isChatExit(question)) return endChat(question);
    // IMPORTANT : Koto conseille « tape contact » ; taper une page seule l'ouvre au lieu de la lui demander.
    const word = question.toLowerCase();
    if (Object.hasOwn(COMMANDS, word) && COMMANDS[word].isPage) return run(word);
    if (isKotoBusy) return;
    const id = nextId.current++;
    const setReply = (line) => setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, output: [line] } : e)));
    setEntries((prev) => [...prev, { id, command: question, isChat: true, output: [{ koto: '', isStreaming: true }] }]);

    const messages = [...chatMessages.current, { role: 'user', content: question }];
    const controller = new AbortController();
    chatAbort.current = controller;
    setIsKotoBusy(true);
    announceBusy(true);
    try {
      const answer = await askKoto(messages, lang, (text) => setReply({ koto: text, isStreaming: true }), controller.signal);
      chatMessages.current = [...messages, { role: 'assistant', content: answer }];
      setReply({ koto: answer || t().kotoEmpty });
    } catch (error) {
      if (error.name === 'AbortError') setReply({ text: t().kotoStopped, tone: 'dim' });
      else {
        // Même en panne, Koto laisse une porte de sortie : le formulaire de contact, en un clic.
        const status = error instanceof KotoError ? error.status : 0;
        setEntries((prev) => prev.map((e) => (e.id === id
          ? { ...e, output: [{ text: t().kotoError(status), tone: 'error' }, { text: t().toContact, cmd: 'contact', isNav: true }] }
          : e)));
      }
    } finally {
      setIsKotoBusy(false);
      announceBusy(false);
    }
  }

  // Clic sur la mascotte : ouvre la discussion (si le terminal est prêt et qu'elle n'est pas déjà ouverte).
  useEffect(() => {
    function onOpen() {
      // Sans Worker (VITE_KOTO_URL vide), le clic ne fait que l'animation : pas de message « indisponible ».
      if (isBooting || !KOTO_URL) return;
      if (!isChatting) run('koto');
      inputRef.current?.focus({ preventScroll: true });
    }
    window.addEventListener(KOTO_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(KOTO_OPEN_EVENT, onOpen);
  });

  // Pas d'autocomplétion de commandes pendant la discussion : on parle à Koto, pas au shell.
  const suggestions = isChatting ? [] : complete(input);
  // Suggestion en grisé après le curseur (comme fish/zsh) quand une seule complétion prolonge la saisie.
  const single = suggestions.length === 1 ? suggestions[0] : '';
  const ghost = !isTyping && single && single.startsWith(input.toLowerCase()) && single.length > input.length ? single.slice(input.length) : '';

  function onKeyDown(event) {
    const isCaretAtEnd = event.currentTarget.selectionStart === input.length;
    if (event.key === 'Tab' && !event.shiftKey) {
      // Sans proposition, Tab garde son rôle normal : indispensable à la navigation clavier.
      if (!suggestions.length) return;
      event.preventDefault();
      if (suggestions.length === 1) setInput(suggestions[0]);
    } else if (event.key === 'ArrowRight' && ghost && isCaretAtEnd) {
      event.preventDefault();
      setInput(input + ghost);
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      const index = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(index);
      setInput(history[index]);
    } else if (event.key === 'ArrowDown' && historyIndex !== null) {
      event.preventDefault();
      const index = historyIndex + 1;
      const isPastEnd = index >= history.length;
      setHistoryIndex(isPastEnd ? null : index);
      setInput(isPastEnd ? '' : history[index]);
    }
  }

  // Comme dans un terminal, un clic dans le journal remet le curseur dans la saisie.
  // Pas sur écran tactile (le clavier surgirait à chaque toucher), ni si on sélectionne du texte à copier.
  function focusInput(event) {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (event.target.closest('button, a, input, textarea, label, form, dialog') || window.getSelection().toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  }

  // Coloration à la frappe : vert si la commande existe, rose sinon.
  const firstWord = input.trim().split(/\s+/)[0].toLowerCase();
  const inputColor = isChatting || !firstWord ? '' : Object.hasOwn(COMMANDS, firstWord) ? 'green' : 'pink';
  const bootSteps = t().bootSteps;

  return (
    <>
      {decor === 'on' && <Backdrop />}
      {/* Grille à trois colonnes sur grand écran : panneaux, terminal, panneaux. Sur mobile, le terminal seul. */}
      <div className="layout">
        <SidePanels side="left" onRun={runClicked} />
        <div className="terminal">
          <header>
            <span><span className="green bold">{PROFILE.user}@portfolio</span></span>
            <nav aria-label={t().navLabel}>
              {NAV_COMMANDS.map((name) => (
                // La commande reste en info-bulle : on apprend en passant qu'on peut aussi la taper.
                <button key={name} type="button" className={`nav-${name}`} onClick={() => runClicked(name)} title={`${name} — ${t().desc[name]}`}>
                  <PixelIcon name={NAV_ICONS[name]} className="nav-icon" />
                  {t().nav[name] ?? name}
                </button>
              ))}
            </nav>
            <MoreMenu onRun={runClicked} />
          </header>

          {/* Hors de <main> : la bannière reste en place, seul le journal défile. */}
          <Banner />

          {/* La saisie est dans la zone qui défile, juste après la dernière réponse, comme dans un vrai
              terminal. Seul le journal est annoncé aux lecteurs d'écran, pas ce qu'on tape. */}
          <main ref={mainRef} onClick={focusInput}>
            <div ref={logRef} role="log" aria-live="polite">
            {isBooting && (
              <>
                {BOOT_AT.filter((at) => bootPercent >= at).map((at, i, shown) => (
                  // Seule la dernière étape affichée est en cours ; les précédentes sont terminées.
                  <p key={at}><Status isDone={i < shown.length - 1} /> <span className="dim">{bootSteps[i]}</span></p>
                ))}
                <p><Bar percent={bootPercent} cells={WIDE_BAR_CELLS} /></p>
                <p className="dim">{t().bootSkip}</p>
              </>
            )}
            {entries.map((entry, i) => (
              <Entry key={entry.id} entry={entry} onRun={submit} isActive={i === entries.length - 1} />
            ))}
            </div>

          {!isBooting && (
            <form onSubmit={(e) => { e.preventDefault(); submit(input); }}>
              <label htmlFor="cmd">{isChatting ? <ChatPrompt /> : <Prompt />}</label>
              <span className="input-wrap">
                <input
                  id="cmd"
                  ref={inputRef}
                  className={inputColor}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  // Écran étroit : le rappel « exit » serait coupé ; le bouton « quitter Koto » à côté suffit.
                  placeholder={isChatting
                    ? (window.matchMedia('(max-width: 500px)').matches ? t().kotoPlaceholderShort : t().kotoPlaceholder)
                    : t().placeholder}
                  aria-label={t().inputLabel}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck="false"
                  autoFocus={window.matchMedia('(pointer: fine)').matches}
                />
                {/* Police à chasse fixe : « input.length ch » tombe pile après le dernier caractère tapé. */}
                {/* Saisie vide : curseur bloc qui clignote, comme un vrai shell (le curseur natif est masqué). */}
                {!input && <span className="block-cursor" aria-hidden="true" />}
                {ghost && <span className="ghost" aria-hidden="true" style={{ left: `${input.length}ch` }}>{ghost}</span>}
              </span>
              {/* Sortie en un clic : plus évident qu'« exit », surtout au doigt sur mobile. */}
              {isChatting && (
                <button type="button" className="chat-exit" onClick={() => { endChat('exit'); inputRef.current?.focus(); }}>
                  ✕ {t().kotoQuit}
                </button>
              )}
              <span className="hint">{suggestions.length > 1 ? suggestions.join('  ') : ''}</span>
            </form>
          )}
          </main>
        </div>
        <SidePanels side="right" onRun={runClicked} />
      </div>
    </>
  );
}

/** Lignes ajoutées sous l'écran d'accueil (whoami) : où aller ensuite, et le clin d'œil au terminal. */
function welcomeLines() {
  return [
    { text: t().welcome, tone: 'welcome' },
    { files: WELCOME_SHORTCUTS.map((name) => ({ name: t().nav[name] ?? name, cmd: name, color: 'blue' })) },
    { text: t().welcomeTip, tone: 'dim' },
  ];
}

/**
 * Menu ⚙ : les commandes « outils » (aide, réglages, fiche système, vider l'écran), hors de la barre
 * pour ne pas intimider un visiteur non technique. Se ferme au choix, à Échap ou au clic ailleurs.
 */
function MoreMenu({ onRun }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    function onPointer(event) {
      if (!ref.current?.contains(event.target)) setIsOpen(false);
    }
    function onKey(event) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  return (
    <div className="more" ref={ref}>
      {/* U+FE0E après ⚙ : roue dentée en caractère texte, pas en emoji coloré sur téléphone. */}
      <button type="button" className="more-toggle" aria-expanded={isOpen} aria-label={t().moreLabel} title={t().moreLabel}
        onClick={() => setIsOpen((open) => !open)}>
        {'\u2699\uFE0E'}
      </button>
      {isOpen && (
        <div className="more-menu" role="menu">
          {MENU_COMMANDS.map((name) => (
            <button key={name} type="button" role="menuitem" onClick={() => { setIsOpen(false); onRun(name); }}>
              <span><PixelIcon name={NAV_ICONS[name]} className="nav-icon" />{t().nav[name] ?? name}</span>
              <span className="dim">{name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
