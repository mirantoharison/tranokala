import { Fragment, useEffect, useRef, useState } from 'react';
import { PROFILE } from './data.js';
import { Bar, Status, WIDE_BAR_CELLS, useProgress } from './progress.jsx';
import { Shots, thumbUrl } from './Shots.jsx';
import { t } from './i18n.js';
import { getIcon } from './icons.js';
import { getBrandLogo } from './brandLogos.js';
import { PIXEL_ICONS } from './pixelIcons.js';
// Généré par scripts/make-portrait.py à partir de ma photo : art ASCII en couleur (palette + segments).
import PORTRAIT from './portrait.json';
import { ContactForm } from './ContactForm.jsx';

const LOADER_MS = 650;
const SKILL_MS = 900;

// Maison des Hautes Terres malgaches (« trano ») : toit très pentu et planches de pignon
// croisées au sommet. Dessinée à la façon des logos neofetch : une seule couleur, et l'ombrage
// vient de la densité des caractères (k x o j i ; : . du plus sombre au plus clair).
// IMPORTANT : les lignes s'alignent colonne par colonne, garder les espaces tels quels.
const LOGO = [
  `        'o       o'`,
  `          o     o`,
  `           x   x`,
  `            k k`,
  `            'x'`,
  `           'j;:'`,
  `          'oji:.'`,
  `         'ojji;:.'`,
  `        'xojji;;:.'`,
  `       'xoojjii;::.'`,
  `      'xxoojjii;;::.'`,
  `     'kxxoojjjii;;::.'`,
  `    'kxxxoojjjiii;;:::'`,
  `   'kkxxxooojjjiii;;:::'`,
  ` \`-:::;;;;iiiiiii;;;;:::-\``,
  `     'xoojjiii;;::...'`,
  `     'x[  ]iii;;[  ].'`,
  `     'x[  ]i| |;[  ].'`,
  `     'xoojji|.|;::...'`,
  `     'xoojji| |;::...'`,
  `\`\`'''....:::::::::....'''\`\``,
];
const SWATCHES = ['dim', 'pink', 'green', 'orange', 'blue', 'purple', 'cyan', 'yellow'];

/**
 * Invite façon « powerline » : utilisateur, dossier et branche git dans des blocs fléchés.
 * IMPORTANT : flèches dessinées en CSS (clip-path) et non avec les glyphes powerline,
 * qui n'existent que dans les polices « Nerd Font » que les visiteurs n'ont pas.
 */
export function Prompt() {
  return (
    <span className="prompt">
      <span className="seg seg-user">{PROFILE.user}@portfolio</span>
      <span className="seg seg-path">~/portfolio</span>
      <span className="seg seg-git">± main</span>{' '}
    </span>
  );
}

/** Invite pendant la discussion avec Koto : un seul bloc, pour qu'on voie qu'on n'est plus dans le shell. */
export function ChatPrompt() {
  return (
    <span className="prompt">
      <span className="seg seg-chat">{t().you}</span>{' '}
    </span>
  );
}

/**
 * Réponse de Koto, écrite au fil du flux. Un curseur clignote tant qu'il écrit ; avant le premier mot,
 * il « réfléchit » (il lit son livre, côté mascotte).
 */
// Pages que Koto cite dans ses réponses (« tape contact ») : un clic les ouvre directement.
const KOTO_LINKS = /\b(contact|projects|experience|skills|about|cv)\b/g;

/**
 * Réponse de Koto, avec les commandes citées rendues cliquables une fois la réponse terminée.
 * @param {{ text: string, isStreaming?: boolean, onRun?: ((cmd: string) => void) | null }} props
 */
function KotoReply({ text, isStreaming, onRun }) {
  // Pas de défilement ici : App suit le bas du journal pendant que la réponse s'allonge.
  // Pendant l'écriture, du texte simple : des boutons qui apparaissent et se décalent gêneraient la lecture.
  const body = isStreaming || !onRun ? text : text.split(KOTO_LINKS).map((piece, i) => (
    i % 2 ? <button key={i} type="button" className="link" onClick={() => onRun(piece)}>{piece}</button> : piece
  ));
  return (
    <p className="koto-reply">
      <span className="green bold">koto › </span>
      {text ? body : (isStreaming && <span className="dim">{t().kotoThinking}</span>)}
      {isStreaming && <span className="koto-caret" aria-hidden="true">▌</span>}
    </p>
  );
}


/**
 * Réponse à une commande. Un `loader` retarde l'affichage du reste.
 *
 * IMPORTANT : seule la dernière réponse est `isActive`. Dans un vrai terminal, une sortie passée
 * n'est que du texte : relancer une commande depuis l'historique ferait sauter l'utilisateur
 * en arrière dans le défilement. Les anciennes sorties deviennent donc inertes, et leurs
 * raccourcis de navigation (« ← retour aux projets »…) disparaissent.
 */
export function Entry({ entry, onRun, isActive }) {
  const loader = entry.output.find((l) => l.loader);
  const [isReady, setIsReady] = useState(!loader);
  return (
    <section>
      <p className="entry-cmd">{entry.isChat ? <ChatPrompt /> : <Prompt />}{entry.command}</p>
      {loader && <Loader label={loader.loader} onDone={() => setIsReady(true)} />}
      {isReady && entry.output
        .filter((l) => !l.loader && (isActive || !l.isNav))
        .map((l, i) => <Line key={i} line={l} onRun={isActive ? onRun : null} onAction={onRun} />)}
    </section>
  );
}

function Loader({ label, onDone }) {
  const [percent] = useProgress(LOADER_MS);
  useEffect(() => {
    if (percent >= 100) onDone();
    // onDone change à chaque rendu : seul le pourcentage doit déclencher.
  }, [percent]);
  return (
    <>
      <p><Status isDone={percent >= 100} /> <span className="dim">{label}…</span></p>
      <p><Bar percent={percent} cells={WIDE_BAR_CELLS} /></p>
    </>
  );
}

/**
 * Logo officiel d'une technologie, décoratif (son nom est écrit à côté). Rien si elle n'en a pas.
 * La couleur de marque passe par une variable CSS, que les thèmes peuvent remplacer.
 */
export function TechIcon({ name }) {
  const icon = getIcon(name);
  if (!icon) {
    // Sinon, logo en couleurs copié d'Iconify (brandLogos.js) : SVG d'origine, contenu figé et sûr.
    const logo = getBrandLogo(name);
    return logo
      ? <svg className="tech-icon is-color" viewBox={logo.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: logo.body }} />
      : null;
  }
  const className = `tech-icon${icon.isDark ? ' is-dark' : ''}${icon.isLight ? ' is-light' : ''}`;
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" style={{ '--brand': icon.color }}>
      <path d={icon.path} />
    </svg>
  );
}

/**
 * Pictogramme pixel art (pixelIcons.js), dessiné à la couleur du texte : il suit le thème.
 * Fusion des pixels voisins d'une ligne en un seul rectangle, comme la bannière et Koto.
 */
/**
 * Cartes de projets de l'écran d'accueil : capture, titre et objectif ; un clic lance `projects <id>`.
 * Ce sont des boutons (clavier, lecteur d'écran) ; ils restent actifs dans les anciennes sorties.
 * @param {{ items: { id: string, title: string, goal: string, shot?: { file: string, caption: string } }[], onRun?: Function }} props
 */
function ProjectCards({ items, onRun }) {
  return (
    <div className="project-cards">
      {items.map((item) => {
        const [name, kind] = item.title.split(' — ');
        return (
          <button key={item.id} type="button" className="project-card" onClick={() => onRun?.(`projects ${item.id}`)}>
            {item.shot && (
              <span className="project-card-shot">
                {/* Vignette décorative : le texte de la carte dit déjà de quoi il s'agit. */}
                <img src={thumbUrl(item.shot.file)} alt="" loading="lazy" decoding="async"
                  style={item.shot.position ? { objectPosition: item.shot.position } : undefined} />
                {item.isGame && <span className="project-card-badge" title={t().playable}>▶<span className="badge-label"> {t().playable}</span></span>}
              </span>
            )}
            <span className="project-card-name">{name}</span>
            {kind && <span className="project-card-kind">{kind}</span>}
            <span className="project-card-goal">{item.goal}</span>
            {item.stack?.length > 0 && (
              <span className="project-card-stack">
                {item.stack.map((tech) => <span key={tech} className="stack-item"><TechIcon name={tech} />{tech}</span>)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Présentation de `about` : nom, métier et paragraphes à gauche, portrait ASCII à droite.
 * IMPORTANT : une grille plutôt qu'un flottant ; avec le flottant, les derniers paragraphes repassaient
 * sous le portrait en pleine largeur, et la colonne de texte changeait de largeur en cours de lecture.
 */
function AboutIntro({ name, role, paragraphs }) {
  return (
    <div className="about">
      <div className="about-text">
        <p className="title page-title">{name}</p>
        <p className="dim page-subtitle">{role}</p>
        {/* Première ligne mise en avant (le « salut »), puis des paragraphes aérés : un texte à lire. */}
        {paragraphs.map((text, i) => <p key={i} className={i ? 'para' : 'para greeting'}>{text}</p>)}
      </div>
      <Portrait />
    </div>
  );
}

/** En-tête d'une fiche projet : nom en grand, type dessous. */
function ProjectHead({ name, kind }) {
  return (
    <div className="project-head">
      <p className="title page-title">{name}</p>
      {kind && <p className="dim page-subtitle">{kind}</p>}
    </div>
  );
}

/**
 * Haut de fiche projet sur toute la largeur : description, résultat et boutons à gauche,
 * cadre « en bref » à droite (catégorie, statut, période, stack cliquable, dépôt).
 * IMPORTANT : requête de conteneur (styles.css) : c'est la largeur du terminal qui décide
 * si le cadre tient à côté du texte, pas celle de l'écran.
 */
function ProjectOverview({ description, impact, actions, facts, onRun, onAction }) {
  const rows = [
    [t().factCategory, facts.category],
    [t().factStatus, <span className={`project-status is-${facts.status}`}>{t().projectStatus[facts.status]}</span>],
    [t().factPeriod, facts.period],
    [t().factStack, <StackLinks names={facts.stack} onRun={onRun} />],
    // Dépôt : logo GitHub + « compte/projet », coupé seulement après « / » (<wbr>), jamais au milieu d'un nom.
    [t().factCode, facts.repo && (
      <a href={facts.repo} target="_blank" rel="noreferrer" className="stack-item">
        <TechIcon name="GitHub" />
        {facts.repo.replace(/^https?:\/\/(www\.)?github\.com\//, '').split('/').flatMap((piece, i) => (i ? ['/', <wbr key={i} />, piece] : [piece]))}
      </a>
    )],
  ].filter(([, value]) => value);
  return (
    <div className="project-overview">
      <div className="project-overview-body">
        <div>
          <p className="description">{description}</p>
          {impact && <p className="impact"><span className="green">{t().impact}</span>{impact}</p>}
          {actions.length > 0 && <Line line={{ actions }} onRun={onRun} onAction={onAction} />}
        </div>
        <Facts title={t().aboutFacts} rows={rows} />
      </div>
    </div>
  );
}

/**
 * Objectif, fonctions, technique d'une fiche projet : trois cadres titrés (même dessin que « en bref »),
 * côte à côte si le terminal a la place, sinon empilés. Le ✓ garde le clin d'œil au « [OK] » du terminal.
 */
// Délai entre deux étapes de la méthode : le temps de voir la précédente se poser, sans faire attendre.
const METHOD_STEP_MS = 650;

/**
 * Méthode de travail : une frise verticale d'étapes numérotées qui apparaissent l'une après l'autre,
 * puis le bouton de contact.
 * IMPORTANT : seulement pour la sortie qu'on vient de lancer (isLive). Une sortie restaurée de l'historique,
 * ou le mouvement réduit demandé par le système, affiche tout d'un coup. « tout afficher » saute l'attente.
 * @param {{ steps: {id: string, number: string, icon: string, title: string, text: string}[], isLive: boolean, onAction?: (cmd: string) => void }} props
 */
function MethodSteps({ steps, isLive, onAction }) {
  const isInstant = !isLive || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [shown, setShown] = useState(isInstant ? steps.length : 1);
  const isDone = shown >= steps.length;
  useEffect(() => {
    if (isDone) return undefined;
    const timer = setTimeout(() => setShown((n) => n + 1), METHOD_STEP_MS);
    return () => clearTimeout(timer);
  }, [shown, isDone]);
  return (
    <div className="method">
      <ol className="method-steps">
        {steps.slice(0, shown).map((step) => (
          <li key={step.id} className={`method-step${isInstant ? '' : ' is-new'}`}>
            <span className="method-marker" aria-hidden="true"><PixelIcon name={step.icon} className="green" /></span>
            <div className="facts step-card method-card">
              <p className="facts-title step-card-title">
                {/* Sur mobile, la frise disparaît faute de place : l'icône passe dans le titre. */}
                <PixelIcon name={step.icon} className="green method-title-icon" />
                <span className="dim">{step.number}</span> {step.title}
              </p>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      {isDone ? (
        <p className="actions method-actions">
          <button type="button" className="action primary" onClick={() => onAction?.('contact')}>{t().methodContact}</button>
          <button type="button" className="action" onClick={() => onAction?.('projects')}>{t().methodProjects}</button>
        </p>
      ) : (
        <p className="method-progress dim">
          {t().methodProgress(shown, steps.length)}{' '}
          <button type="button" className="link" onClick={() => setShown(steps.length)}>{t().methodSkip}</button>
        </p>
      )}
    </div>
  );
}

// Icône propre à chaque section, dans l'ordre : objectif (cible/étoile), fonctions (réglages), technique (puce).
const STEP_ICONS = ['star', 'sliders', 'chip'];

function ProjectSteps({ steps }) {
  return (
    <div className="project-steps">
      <div className="project-steps-grid">
        {steps.map((step, i) => (
          <div key={step.number} className="facts step-card">
            <p className="facts-title step-card-title">
              <PixelIcon name={STEP_ICONS[i] ?? 'check'} className="green" /> <span className="dim">{step.number}</span> {step.label}
            </p>
            <p>{step.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Stack d'une fiche projet, logos compris. Chaque techno présente ailleurs ouvre la liste filtrée ;
 * sans `onRun` (ancienne sortie), simple texte.
 */
function StackLinks({ names, onRun }) {
  return (
    // Pas de séparateur « · » : il resterait orphelin en bout de ligne quand la stack passe à la ligne ;
    // l'espacement (gap) suffit à distinguer les technos, chacune avec son logo.
    <span className="stack-links">
      {names.map((tech) => (
        <span key={tech} className="stack-chunk">
          {onRun ? (
            <button type="button" className="stack-item stack-filter" title={t().projectFilterHint(tech)}
              onClick={() => onRun(`projects ${tech.toLowerCase()}`)}>
              <TechIcon name={tech} />{tech}
            </button>
          ) : <span className="stack-item"><TechIcon name={tech} />{tech}</span>}
        </span>
      ))}
    </span>
  );
}

/** Infos pratiques dans un cadre titré (même dessin que le formulaire de contact) : libellé, valeur. */
function Facts({ title, rows }) {
  if (!rows.length) return null;
  return (
    <div className="facts">
      <p className="facts-title">{title}</p>
      <dl>
        {rows.map(([key, value]) => (
          <div key={key} className="facts-row"><dt className="blue">{key}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </div>
  );
}

/**
 * Mon portrait en art ASCII coloré. Le conteneur fixe la largeur, la police s'y ajuste (styles.css :
 * --cols et unités cqi) : le portrait remplit toute la largeur du téléphone sans jamais déborder.
 * Chaque ligne est une suite de segments [couleur, texte] ; -1 = fond (espaces sans couleur).
 */
function Portrait() {
  return (
    <div className="portrait" role="img" aria-label={t().portraitAlt}>
      {/* steps(n) : le portrait se dévoile ligne de caractères par ligne, comme une image chargée par modem. */}
      <pre style={{ '--cols': PORTRAIT.columns, animationTimingFunction: `steps(${PORTRAIT.lines.length}, end)` }} aria-hidden="true">
        {PORTRAIT.lines.map((segments, y) => (
          <Fragment key={y}>
            {segments.map(([color, text], i) => (
              color < 0 ? text : <span key={i} style={{ color: PORTRAIT.palette[color] }}>{text}</span>
            ))}
            {'\n'}
          </Fragment>
        ))}
      </pre>
    </div>
  );
}

export function PixelIcon({ name, className }) {
  const grid = PIXEL_ICONS[name];
  if (!grid) return null;
  // Carré commun à toutes les icônes : sinon une grille plus basse serait agrandie et paraîtrait plus grosse.
  const size = Math.max(grid[0].length, grid.length);
  const top = Math.floor((size - grid.length) / 2);
  const rects = grid.flatMap((row, y) =>
    [...row.matchAll(/#+/g)].map((m) => <rect key={`${y}-${m.index}`} x={m.index} y={top + y} width={m[0].length} height={1} />));
  return (
    <span className={className}>
      <svg className="pixel-icon" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" aria-hidden="true">
        {rects}
      </svg>
    </span>
  );
}

/**
 * Bouton « copier » : affiche « copié ✓ » deux secondes.
 * IMPORTANT : navigator.clipboard n'existe qu'en HTTPS ou sur localhost ; en test sur le réseau local
 * (http://192.168…), on retombe sur l'ancienne méthode execCommand pour que le bouton marche quand même.
 */
function CopyButton({ text, label = t().copy, className = 'copy' }) {
  const [isCopied, copy] = useCopy(text);
  return (
    <button type="button" className={`${className}${isCopied ? ' is-done' : ''}`} onClick={copy} aria-live="polite">
      {isCopied ? t().copied : label}
    </button>
  );
}

/**
 * Pluie de caractères (commande cachée `matrix`) dans la couleur verte du thème, cinq secondes,
 * puis elle s'efface. Mouvement réduit demandé par le système : une seule image fixe.
 */
function MatrixRain() {
  const canvasRef = useRef(null);
  const [isDone, setIsDone] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const style = getComputedStyle(canvas);
    const color = style.color;
    const background = style.backgroundColor;
    const size = 14;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    context.scale(ratio, ratio);
    const columns = Math.floor(canvas.clientWidth / size);
    const drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -20));
    const glyphs = 'アイウエオカキクケコサシスセソ0123456789ABCDEF<>/{}=;';
    context.font = `${size}px monospace`;
    const draw = () => {
      // Voile semi-transparent : les colonnes laissent une traîne qui s'estompe.
      context.globalAlpha = 0.18;
      context.fillStyle = background;
      context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      context.globalAlpha = 1;
      context.fillStyle = color;
      drops.forEach((y, x) => {
        context.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], x * size, y * size);
        drops[x] = y * size > canvas.clientHeight && Math.random() > 0.95 ? 0 : y + 1;
      });
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let i = 0; i < 30; i += 1) draw();
      return undefined;
    }
    const timer = setInterval(draw, 50);
    const stop = setTimeout(() => { clearInterval(timer); setIsDone(true); }, 5000);
    return () => { clearInterval(timer); clearTimeout(stop); };
  }, []);
  return <canvas ref={canvasRef} className={`matrix-rain green${isDone ? ' is-done' : ''}`} aria-hidden="true" />;
}

/** Copie `text` dans le presse-papiers ; renvoie [vient d'être copié, copier]. */
function useCopy(text) {
  const [isCopied, setIsCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return undefined;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = Object.assign(document.createElement('textarea'), { value: text });
      area.style.cssText = 'position:fixed;opacity:0';
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setIsCopied(true);
  };
  return [isCopied, copy];
}

/**
 * Une compétence : logo, nom, barre. Si des projets du site l'utilisent (et que la sortie est active),
 * le nom devient un bouton qui ouvre `projects <techno>`.
 */
function Skill({ name, count, max, hasProjects, onRun }) {
  const [percent] = useProgress(SKILL_MS);
  const label = (
    <>
      {/* Case de largeur fixe, vide si pas de logo : les noms et les barres restent alignés. */}
      <span className="icon-slot"><TechIcon name={name} /></span>
      <span className="skill-name">{name}</span>
    </>
  );
  return (
    <p className="skill">
      {hasProjects && onRun ? (
        <button type="button" className="skill-label is-link" title={t().skillSeeProjects(name)}
          onClick={() => onRun(`projects ${name.toLowerCase()}`)}>{label}</button>
      ) : <span className="skill-label">{label}</span>}
      <Bar percent={Math.round((count / max) * percent)} label={String(count)} unit={t().projectUnit(count)} />
    </p>
  );
}

/** Tableau des compétences : une carte par famille, en grille (deux colonnes si la place le permet). */
function SkillBoard({ groups, max, onRun }) {
  return (
    <div className="skill-board">
      {groups.map((group) => (
        <section key={group.id} className="skill-card">
          <p className="group-title">{group.label}</p>
          {group.skills.map((skill) => <Skill key={skill.name} {...skill} max={max} onRun={onRun} />)}
        </section>
      ))}
    </div>
  );
}

function Neofetch({ rows }) {
  const title = `${PROFILE.user}@portfolio`;
  return (
    <div className="neofetch">
      <pre className="logo" aria-hidden="true">
        {LOGO.map((text, i) => <div key={i}>{text}</div>)}
      </pre>
      <div className="neofetch-info">
        <p className="green bold">{title}</p>
        {/* Trait de la longueur du titre, comme le vrai neofetch. */}
        <p className="dim" aria-hidden="true">{'─'.repeat(title.length)}</p>
        {rows.map(([key, value]) => (
          <p key={key}><span className="blue bold">{key}</span><span className="dim">:</span> {value}</p>
        ))}
        <div className="swatches" aria-hidden="true">
          {SWATCHES.map((color) => <span key={color} style={{ background: `var(--${color})` }} />)}
        </div>
      </div>
    </div>
  );
}

// Aperçu au survol : seulement avec une vraie souris (pas d'aperçu collé sous le doigt sur mobile).
const CAN_HOVER = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const PREVIEW_WIDTH = 240;

/** Place l'aperçu à droite du pointeur, ou à gauche s'il sortirait de l'écran. */
function previewPosition(event) {
  const x = event.clientX + 18 + PREVIEW_WIDTH > window.innerWidth ? event.clientX - 18 - PREVIEW_WIDTH : event.clientX + 18;
  return { left: x, top: Math.min(event.clientY + 14, window.innerHeight - PREVIEW_WIDTH * 0.625 - 8) };
}

/**
 * Liste de la commande `projects` : compteur, intertitres par catégorie, puis une ligne par projet
 * (identifiant, nom + type, technologies cliquables qui filtrent, statut).
 * Sans `onRun` (ancienne sortie), tout reste affiché mais plus rien n'est cliquable.
 * IMPORTANT : la ligne n'est pas un seul bouton, car les technologies sont elles-mêmes des boutons
 * (un bouton dans un bouton est invalide) ; le bouton principal porte le focus et le clavier,
 * le clic ailleurs sur la ligne n'est qu'un raccourci souris.
 */
function ProjectList({ groups, summary, isFiltered, onRun }) {
  const listRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const isActive = Boolean(onRun);

  /** ↑ ↓ Début Fin : passe d'un projet à l'autre ; Échap rend la main à la saisie du terminal. */
  function onKeyDown(event) {
    const buttons = [...listRef.current.querySelectorAll('.project-row-main')];
    const index = buttons.indexOf(event.currentTarget);
    const target = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      buttons[Math.max(0, Math.min(buttons.length - 1, target))].focus();
    } else if (event.key === 'Escape') {
      document.getElementById('cmd')?.focus();
    }
  }

  return (
    <div className="project-list" ref={listRef}>
      <p className="project-summary">
        <span className="dim">{summary}</span>
        {isFiltered && isActive && (
          <button type="button" className="link project-all" onClick={() => onRun('projects')}>{t().projectAll}</button>
        )}
      </p>
      {groups.map((group) => (
        <section key={group.id} className="project-group" aria-label={group.label}>
          <p className="project-group-title">{group.label} <span className="dim">({group.rows.length})</span></p>
          {group.rows.map((row) => {
            const open = () => onRun(`projects ${row.id}`);
            const hover = CAN_HOVER && isActive && row.shot ? {
              onPointerMove: (e) => setPreview({ shot: row.shot, ...previewPosition(e) }),
              onPointerLeave: () => setPreview(null),
            } : {};
            const MainTag = isActive ? 'button' : 'span';
            return (
              <div key={row.id} className={`project-row${isActive ? ' is-active' : ''}`} onClick={isActive ? open : undefined} {...hover}>
                <MainTag className="project-row-main" {...(isActive ? { type: 'button', onClick: (e) => { e.stopPropagation(); open(); }, onKeyDown } : {})}>
                  <span className="project-row-id">{row.id}</span>
                  <span className="project-row-title">
                    <span className="project-row-name">{row.name}</span>
                    {row.isGame && <span className="project-row-badge" title={t().playable}>▶</span>}
                    {row.kind && <span className="project-row-kind">{row.kind}</span>}
                    {row.period && <span className="project-row-period"> · {row.period}</span>}
                  </span>
                </MainTag>
                <span className="project-row-stack dim">
                  {row.stack.map((tech, j) => (
                    <Fragment key={tech}>
                      {j > 0 && ' · '}
                      {isActive ? (
                        <button type="button" className="stack-item stack-filter" title={t().projectFilterHint(tech)}
                          onClick={(e) => { e.stopPropagation(); onRun(`projects ${tech.toLowerCase()}`); }}>
                          <TechIcon name={tech} />{tech}
                        </button>
                      ) : <span className="stack-item"><TechIcon name={tech} />{tech}</span>}
                    </Fragment>
                  ))}
                </span>
                <span className={`project-status is-${row.status}`}>{t().projectStatus[row.status]}</span>
              </div>
            );
          })}
        </section>
      ))}
      {/* isActive : après un clic, la liste devient une ancienne sortie ; l'aperçu ne doit pas y rester accroché. */}
      {preview && isActive && (
        <img className="project-preview" src={thumbUrl(preview.shot.file)} alt=""
          style={{ left: preview.left, top: preview.top, width: PREVIEW_WIDTH, objectPosition: preview.shot.position ?? 'top left' }} />
      )}
    </div>
  );
}

/** Une ligne de sortie. `onRun` absent = ancienne sortie : les commandes cliquables redeviennent du texte. */
function Line({ line, onRun, onAction }) {
  if (line.neofetch) return <Neofetch rows={line.neofetch} />;
  if (line.koto !== undefined) return <KotoReply text={line.koto} isStreaming={line.isStreaming} onRun={onRun} />;
  if (line.skill) return <Skill {...line.skill} />;
  if (line.skillBoard) return <SkillBoard groups={line.skillBoard} max={line.max} onRun={onRun} />;
  if (line.shots) return <Shots items={line.shots} />;
  if (line.portrait) return <Portrait />;
  if (line.about) return <AboutIntro {...line.about} />;
  if (line.projectHead) return <ProjectHead {...line.projectHead} />;
  if (line.projectSteps) return <ProjectSteps steps={line.projectSteps} />;
  if (line.methodSteps) return <MethodSteps steps={line.methodSteps} isLive={Boolean(onRun)} onAction={onAction} />;
  if (line.projectOverview) return <ProjectOverview {...line.projectOverview} onRun={onRun} onAction={onAction} />;
  if (line.matrix) return <MatrixRain />;
  if (line.navRow) {
    // Liens de navigation sur une seule ligne (fiche projet : retour, précédent, suivant).
    return (
      <p className="nav-row">
        {line.navRow.map((item, i) => (item ? (
          <button key={item.cmd} type="button" className="link" title={item.title} onClick={() => onRun?.(item.cmd)}>{item.label}</button>
        ) : <span key={i} />))}
      </p>
    );
  }
  if (line.facts) return <Facts {...line.facts} />;
  if (line.projectCards) return <ProjectCards items={line.projectCards} onRun={onAction} />;
  if (line.projectList) return <ProjectList {...line.projectList} onRun={onRun} />;
  if (line.choices) {
    // Réglages de `config` : une rangée par réglage, chaque valeur cliquable, la valeur active marquée.
    return line.choices.map(({ label, options }) => (
      <p key={label} className="choices">
        <span className="dim">{`  ${label.padEnd(10)}`}</span>
        {options.map((o) =>
          onRun ? (
            <button key={o.name} type="button" className={`link ${o.isCurrent ? 'green bold' : 'blue'}`} onClick={() => onRun(o.cmd)}>
              {o.isCurrent ? `● ${o.name}` : o.name}
            </button>
          ) : (
            <span key={o.name} className={o.isCurrent ? 'green bold' : ''}>{o.isCurrent ? `● ${o.name}` : o.name}</span>
          ),
        )}
      </p>
    ));
  }
  if (line.contactForm) return <ContactForm />;
  if (line.contact) {
    const c = line.contact;
    const isMail = c.url.startsWith('mailto:');
    return (
      <p className={`contact-row ${line.tone ?? ''}`}>
        <span className="icon-slot"><TechIcon name={c.icon} /></span>
        <span className="contact-label">{c.label}</span>
        <a href={c.url} {...(isMail ? {} : { target: '_blank', rel: 'noreferrer' })}>{c.text}</a>
        {c.canCopy && <CopyButton text={c.text} />}
      </p>
    );
  }
  if (line.actions) {
    // Vrais boutons d'action (accueil, CV, contact) : ils restent actifs dans l'historique.
    return (
      <p className="actions">
        {line.actions.map((a) => (
          // Bouton qui lance une commande (accueil) : actif même dans une ancienne sortie,
          // contrairement aux liens du terminal, parce qu'un visiteur le voit comme un vrai bouton.
          a.copy ? (
            <CopyButton key={a.label} text={a.copy} label={a.label} className="action" />
          ) : a.cmd ? (
            <button key={a.label} type="button" className={`action${a.isPrimary ? ' primary' : ''}`} onClick={() => onAction?.(a.cmd)}>
              {a.label}
            </button>
          ) : (
            <a
              key={a.label}
              className={`action${a.isPrimary ? ' primary' : ''}`}
              href={a.url}
              {...(a.download ? { download: a.download } : a.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}
            >
              {a.label}
            </a>
          )
        ))}
      </p>
    );
  }
  if (line.tags) {
    // Liste de technologies sans compteur : chaque nom garde son logo, et un nom ne se coupe jamais en deux.
    return (
      <p className={`tags ${line.tone ?? ''}`}>
        {line.tags.map((name) => <span key={name} className="tag"><TechIcon name={name} />{name}</span>)}
      </p>
    );
  }
  if (line.files) {
    return (
      <div className="files">
        {line.files.map((f) =>
          onRun ? (
            <button key={f.name} type="button" className={`link ${f.color}`} onClick={() => onRun(f.cmd)}>
              {f.name}
            </button>
          ) : (
            <span key={f.name} className={f.color}>{f.name}</span>
          ),
        )}
      </div>
    );
  }

  const className = line.tone ?? '';
  const content = line.parts
    ? line.parts.map(([text, color], i) =>
      // Un segment { pixel: 'mic' } est un pictogramme, pas du texte.
      text?.pixel ? <PixelIcon key={i} name={text.pixel} className={color} />
        // { stack: [...] } : technologies avec leur logo, dans UN seul span (le CSS mobile cible les segments par rang).
        : text?.stack ? (
          <span key={i} className={`${color ?? ''} stack-inline`}>
            {'  '}
            {text.stack.map((name, j) => (
              <Fragment key={name}>{j > 0 && ' · '}<span className="stack-item"><TechIcon name={name} />{name}</span></Fragment>
            ))}
          </span>
        )
          : <span key={i} className={color}>{text}</span>)
    : line.text;
  if (line.cmd && onRun) {
    return (
      <p className={className}>
        <button type="button" className="link" onClick={() => onRun(line.cmd)}>{content}</button>
      </p>
    );
  }
  if (line.url) {
    // Un fichier à télécharger (CV) s'ouvre sur place ; un lien externe, dans un nouvel onglet.
    const target = line.download ? {} : { target: '_blank', rel: 'noreferrer' };
    return <p className={className}><a href={line.url} download={line.download || undefined} {...target}>{content}</a></p>;
  }
  return <p className={className}>{content}</p>;
}
