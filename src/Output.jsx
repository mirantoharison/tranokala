import { useEffect, useRef, useState } from 'react';
import { PROFILE } from './data.js';
import { Bar, Status, WIDE_BAR_CELLS, useProgress } from './progress.jsx';
import { Shots } from './Shots.jsx';
import { t } from './i18n.js';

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
  const ref = useRef(null);

  useEffect(() => {
    // Comme un terminal : on descend jusqu'à l'invite, qui suit la dernière réponse.
    // L'accueil reste en haut, et une ancienne entrée ne doit pas voler le défilement.
    if (entry.isWelcome || ref.current.nextElementSibling) return;
    ref.current.closest('main')?.querySelector('form')?.scrollIntoView({ block: 'nearest' });
  }, [isReady, entry.isWelcome]);

  return (
    <section ref={ref}>
      <p><Prompt />{entry.command}</p>
      {loader && <Loader label={loader.loader} onDone={() => setIsReady(true)} />}
      {isReady && entry.output
        .filter((l) => !l.loader && (isActive || !l.isNav))
        .map((l, i) => <Line key={i} line={l} onRun={isActive ? onRun : null} />)}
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

function Skill({ name, count, max }) {
  const [percent] = useProgress(SKILL_MS);
  return (
    <p className="skill">
      <span>{`  ${name.padEnd(13)}`}</span>
      <Bar percent={Math.round((count / max) * percent)} label={t().projectCount(count)} />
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
function Line({ line, onRun }) {
  if (line.neofetch) return <Neofetch rows={line.neofetch} />;
  if (line.skill) return <Skill {...line.skill} />;
  if (line.shots) return <Shots items={line.shots} />;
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
    ? line.parts.map(([text, color], i) => <span key={i} className={color}>{text}</span>)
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
