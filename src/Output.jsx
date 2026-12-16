import { Fragment, useEffect, useState } from 'react';
import { PROFILE } from './data.js';
import { Bar, Status, WIDE_BAR_CELLS, useProgress } from './progress.jsx';
import { Shots } from './Shots.jsx';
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
function KotoReply({ text, isStreaming }) {
  // Pas de défilement ici : App suit le bas du journal pendant que la réponse s'allonge.
  return (
    <p className="koto-reply">
      <span className="green bold">koto › </span>
      {text || (isStreaming && <span className="dim">{t().kotoThinking}</span>)}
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
      <p>{entry.isChat ? <ChatPrompt /> : <Prompt />}{entry.command}</p>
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
              // Vignette décorative : le texte de la carte dit déjà de quoi il s'agit.
              <img src={`${import.meta.env.BASE_URL}shots/${item.shot.file}`} alt="" loading="lazy" decoding="async" />
            )}
            <span className="project-card-name">{name}</span>
            {kind && <span className="project-card-kind">{kind}</span>}
            <span className="project-card-goal">{item.goal}</span>
          </button>
        );
      })}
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
      <pre style={{ '--cols': PORTRAIT.columns }} aria-hidden="true">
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
function CopyButton({ text }) {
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
  return (
    <button type="button" className={`copy${isCopied ? ' is-done' : ''}`} onClick={copy} aria-live="polite">
      {isCopied ? t().copied : t().copy}
    </button>
  );
}

function Skill({ name, count, max }) {
  const [percent] = useProgress(SKILL_MS);
  return (
    <p className="skill">
      {/* Case de largeur fixe, vide si pas de logo : les noms et les barres restent alignés. */}
      <span><span className="icon-slot"><TechIcon name={name} /></span>{name.padEnd(13)}</span>
      <Bar percent={Math.round((count / max) * percent)} label={String(count)} unit={t().projectUnit(count)} />
    </p>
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

/** Une ligne de sortie. `onRun` absent = ancienne sortie : les commandes cliquables redeviennent du texte. */
function Line({ line, onRun, onAction }) {
  if (line.neofetch) return <Neofetch rows={line.neofetch} />;
  if (line.koto !== undefined) return <KotoReply text={line.koto} isStreaming={line.isStreaming} />;
  if (line.skill) return <Skill {...line.skill} />;
  if (line.shots) return <Shots items={line.shots} />;
  if (line.portrait) return <Portrait />;
  if (line.projectCards) return <ProjectCards items={line.projectCards} onRun={onAction} />;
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
          a.cmd ? (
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
