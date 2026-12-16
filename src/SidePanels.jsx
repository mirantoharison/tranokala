import { useEffect, useState } from 'react';
import { SKILLS } from './data.js';
import { getExperience, getProfile, getProjects } from './content.js';
import { getCurrentLang, t } from './i18n.js';
import { PixelIcon, TechIcon } from './Output.jsx';

// Fuseau de Madagascar (UTC+3, sans heure d'été) : l'heure qu'il est chez Miranto, pas chez le visiteur.
const TIME_ZONE = 'Indian/Antananarivo';
// Les compétences les plus utilisées, toutes familles confondues (nombre de projets).
const TOP_SKILLS = Object.values(SKILLS).flatMap((group) => Object.entries(group))
  .sort((a, b) => b[1] - a[1]).slice(0, 5);

// Petits drapeaux en pixel art (15 × 9), aux couleurs officielles : un emoji drapeau ne s'affiche pas
// sous Windows (deux lettres à la place) et jurerait avec le reste du décor.
const FLAG_COLORS = { W: '#ffffff', R: '#fc3d32', G: '#007e3a', B: '#0055a4', F: '#ef4135', U: '#012169', C: '#c8102e' };
const FLAG_W = 15;
const FLAG_H = 9;
const FLAGS = {
  // Madagascar : bande blanche verticale (un tiers), puis rouge en haut et vert en bas.
  mg: (col, row) => (col < 5 ? 'W' : row < 4.5 ? 'R' : 'G'),
  // France : bleu, blanc, rouge.
  fr: (col) => (col < 5 ? 'B' : col < 10 ? 'W' : 'F'),
  // Royaume-Uni, simplifié : croix rouge fine bordée de blanc, diagonales blanches d'un coin à l'autre.
  en: (col, row) => {
    if (col === 7 || row === 4) return 'C';
    if (col === 6 || col === 8 || row === 3 || row === 5) return 'W';
    const along = (row + 0.5) * (FLAG_W / FLAG_H);
    const isDiagonal = Math.abs(col + 0.5 - along) < 0.9 || Math.abs(FLAG_W - col - 0.5 - along) < 0.9;
    return isDiagonal ? 'W' : 'U';
  },
};
// Langue reconnue au nom, en français comme en anglais (le texte vient de data.js / data.en.js).
const FLAG_OF = [[/malga/i, 'mg'], [/fran|french/i, 'fr'], [/angl|english/i, 'en']];

function Flag({ code }) {
  const paint = FLAGS[code];
  if (!paint) return <span className="flag" />;
  const cells = [];
  for (let row = 0; row < FLAG_H; row++) {
    for (let col = 0; col < FLAG_W; col++) {
      cells.push(<rect key={`${col}-${row}`} x={col} y={row} width={1} height={1} fill={FLAG_COLORS[paint(col, row)]} />);
    }
  }
  return <svg className="flag" viewBox={`0 0 ${FLAG_W} ${FLAG_H}`} shapeRendering="crispEdges" aria-hidden="true">{cells}</svg>;
}

function useLocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    // 20 s suffisent pour une horloge à la minute, sans réveiller la page chaque seconde.
    const timer = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** Cadre façon fenêtre de terminal : icône et titre incrustés dans la bordure du haut. */
function Panel({ icon, title, children }) {
  return (
    <section className="panel">
      <h2 className="panel-title"><PixelIcon name={icon} className="panel-title-icon" />{title}</h2>
      {children}
    </section>
  );
}

/**
 * Panneaux de chaque côté du terminal, sur grand écran seulement (voir styles.css) :
 * des infos utiles d'un coup d'œil, cliquables vers la page correspondante.
 * @param {{side: 'left' | 'right', onRun: (command: string) => void}} props
 */
export default function SidePanels({ side, onRun }) {
  const lang = getCurrentLang();
  const now = useLocalTime();
  const profile = getProfile(lang);

  if (side === 'left') {
    const time = new Intl.DateTimeFormat(lang, { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' }).format(now);
    const day = new Intl.DateTimeFormat(lang, { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' }).format(now);
    const job = getExperience(lang)[0];
    return (
      <aside className="side side-left" aria-label={t().panelsLabel}>
        <Panel icon="clock" title={t().panelTime}>
          <p className="panel-clock">{time}</p>
          <p className="dim">{day}</p>
          <p className="dim">{profile.location.split(',')[0]} · UTC+3</p>
        </Panel>
        <Panel icon="check" title={t().panelStatus}>
          <p><span className="green status-dot">●</span> {t().panelAvailable}</p>
          <p className="dim">{profile.availability}</p>
          {profile.responseTime && <p className="dim">{profile.responseTime}</p>}
          <button type="button" className="panel-link is-primary" onClick={() => onRun('contact')}><span className="arrow">→</span>{t().nav.contact}</button>
        </Panel>
        {job && (
          <Panel icon="briefcase" title={t().panelNow}>
            <p className="strong">{job.title}</p>
            <p className="dim">{job.company.split('·')[0].trim()}</p>
            <button type="button" className="panel-link" onClick={() => onRun('experience')}><span className="arrow">→</span>{t().nav.experience}</button>
          </Panel>
        )}
      </aside>
    );
  }

  const featured = getProjects(lang).find((p) => !p.isSelf);
  const [name, ...rest] = featured.title.split(' — ');
  return (
    <aside className="side side-right" aria-label={t().panelsLabel}>
      <Panel icon="star" title={t().panelFeatured}>
        <p className="strong">{name}</p>
        {rest.length > 0 && <p className="dim">{rest.join(' — ')}</p>}
        <button type="button" className="panel-link" onClick={() => onRun(`projects ${featured.id}`)}><span className="arrow">→</span>{t().panelSeeProject}</button>
      </Panel>
      <Panel icon="chip" title={t().panelStack}>
        {TOP_SKILLS.map(([skill, count]) => (
          <p key={skill} className="panel-row"><span className="row-icon"><TechIcon name={skill} /></span><span>{skill}</span><span className="dim">{count}</span></p>
        ))}
        <button type="button" className="panel-link" onClick={() => onRun('skills')}><span className="arrow">→</span>{t().nav.skills}</button>
      </Panel>
      <Panel icon="globe" title={t().panelLangs}>
        {profile.languages.split(/,\s*/).map((text) => {
          // « malgache (langue maternelle) » → nom à gauche, niveau court à droite : tient sur une ligne.
          const [, name = text, level = ''] = text.match(/^([^(]+?)\s*(?:\((.+)\))?$/) ?? [];
          const isNative = /maternelle|native/i.test(level);
          return (
            <p key={text} className="panel-row">
              <span className="row-icon"><Flag code={FLAG_OF.find(([pattern]) => pattern.test(name))?.[1]} /></span>
              <span>{name}</span>
              <span className="dim">{isNative ? t().panelNative : level}</span>
            </p>
          );
        })}
      </Panel>
    </aside>
  );
}
