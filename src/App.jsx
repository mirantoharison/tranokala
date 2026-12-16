import { useEffect, useRef, useState } from 'react';
import { COMMANDS, NAV_COMMANDS, THEMES, execute, complete } from './commands.js';
import { FONT_NAMES, fontStack } from './fonts.js';
import { LANGS, detectLang, setCurrentLang, t } from './i18n.js';
import { PROFILE } from './data.js';
import Banner from './Banner.jsx';
import { Entry, Prompt } from './Output.jsx';
import { Bar, Status, WIDE_BAR_CELLS, useProgress } from './progress.jsx';

const BOOT_MS = 1600;
// Pourcentage d'apparition de chaque étape (les textes sont dans i18n.js).
const BOOT_AT = [0, 30, 60, 90];

// IMPORTANT : on n'enregistre que les choix explicites (commandes `theme`, `font`, `lang`). Enregistrer la
// valeur par défaut la figerait chez chaque visiteur et masquerait tout futur changement de défaut.
const THEME_KEY = 'theme-choice';
const FONT_KEY = 'font-choice';
const LANG_KEY = 'lang-choice';
// Présent dès la première visite terminée : les suivantes sautent l'animation de démarrage.
const VISITED_KEY = 'has-visited';

// Raccourcis proposés sous l'accueil, pour qui ne sait pas quoi taper.
const WELCOME_SHORTCUTS = ['projects', 'about', 'skills', 'contact', 'cv'];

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

export default function App() {
  const [theme, setTheme] = useState(() => readChoice(THEME_KEY, THEMES));
  const [font, setFont] = useState(() => readChoice(FONT_KEY, FONT_NAMES));
  const [lang, setLang] = useState(() => readChoice(LANG_KEY, LANGS, detectLang()));
  const [entries, setEntries] = useState([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(null);
  const [isReturning] = useState(hasVisited);
  const [bootPercent, finishBoot] = useProgress(BOOT_MS, isReturning);
  const nextId = useRef(0);
  const inputRef = useRef(null);
  const hasWelcomed = useRef(false);
  const isBooting = bootPercent < 100;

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
  function run(command, { fromHistory = false, ...extra } = {}) {
    let isCleared = false;
    const ctx = { theme, setTheme: chooseTheme, font, setFont: chooseFont, setLang: chooseLang, clear: () => { isCleared = true; } };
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
    run('neofetch', { isWelcome: true });
    // Arrivée par un lien partagé : on affiche directement la page demandée, sous l'accueil.
    const linked = commandFromHash();
    if (linked) run(linked, { fromHistory: true });
  }, [isBooting]);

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
    run(command);
  }

  const suggestions = complete(input);
  // Suggestion en grisé après le curseur (comme fish/zsh) quand une seule complétion prolonge la saisie.
  const single = suggestions.length === 1 ? suggestions[0] : '';
  const ghost = single && single.startsWith(input.toLowerCase()) && single.length > input.length ? single.slice(input.length) : '';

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
    if (event.target.closest('button, a, input, dialog') || window.getSelection().toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  }

  // Coloration à la frappe : vert si la commande existe, rose sinon.
  const firstWord = input.trim().split(/\s+/)[0].toLowerCase();
  const inputColor = !firstWord ? '' : Object.hasOwn(COMMANDS, firstWord) ? 'green' : 'pink';
  const bootSteps = t().bootSteps;

  return (
    <div className="terminal">
      <header>
        <span><span className="green bold">{PROFILE.user}@portfolio</span></span>
        <nav aria-label={t().navLabel}>
          {NAV_COMMANDS.map((name) => (
            <button key={name} type="button" onClick={() => submit(name)} title={t().desc[name]}>{name}</button>
          ))}
        </nav>
      </header>

      {/* Hors de <main> : la bannière reste en place, seul le journal défile. */}
      <Banner />

      {/* La saisie est dans la zone qui défile, juste après la dernière réponse, comme dans un vrai
          terminal. Seul le journal est annoncé aux lecteurs d'écran, pas ce qu'on tape. */}
      <main onClick={focusInput}>
        <div role="log" aria-live="polite">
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
          <label htmlFor="cmd"><Prompt /></label>
          <span className="input-wrap">
            <input
              id="cmd"
              ref={inputRef}
              className={inputColor}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={t().placeholder}
              aria-label={t().inputLabel}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck="false"
              autoFocus={window.matchMedia('(pointer: fine)').matches}
            />
            {/* Police à chasse fixe : « input.length ch » tombe pile après le dernier caractère tapé. */}
            {ghost && <span className="ghost" aria-hidden="true" style={{ left: `${input.length}ch` }}>{ghost}</span>}
          </span>
          <span className="hint">{suggestions.length > 1 ? suggestions.join('  ') : ''}</span>
        </form>
      )}
      </main>
    </div>
  );
}

/** Lignes ajoutées sous le neofetch d'accueil : où cliquer, quoi taper. */
function welcomeLines() {
  return [
    { text: t().welcome, tone: 'welcome' },
    { files: WELCOME_SHORTCUTS.map((name) => ({ name, cmd: name, color: 'blue' })) },
    { text: t().welcomeTip, tone: 'dim' },
  ];
}
