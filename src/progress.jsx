import { useEffect, useState } from 'react';
import { t } from './i18n.js';

const TICK_MS = 40;
// Largeurs en caractères ; sur petit écran, le CSS raccourcit la barre pour qu'elle tienne.
const BAR_CELLS = 28;
export const WIDE_BAR_CELLS = 48;

/**
 * Anime un pourcentage de 0 à 100.
 * IMPORTANT : basé sur l'horloge et non sur requestAnimationFrame, qui se fige dans un onglet caché.
 * @param {number} durationMs
 * @param {boolean} [isInitiallyDone] démarrer à 100 % (pas d’animation)
 * @returns {[number, () => void]} pourcentage courant et fonction pour sauter à la fin
 */
export function useProgress(durationMs, isInitiallyDone = false) {
  // isInitiallyDone : démarre à 100 % (visiteur qui revient), sans afficher l'animation une seule image.
  const [percent, setPercent] = useState(
    () => (isInitiallyDone || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 0),
  );
  const isDone = percent >= 100;

  useEffect(() => {
    if (isDone) return undefined;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - startedAt) / durationMs) * 100));
      setPercent((current) => Math.max(current, next));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isDone, durationMs]);

  return [percent, () => setPercent(100)];
}

/**
 * Barre façon terminal : « [||||||||------] 64% ».
 * IMPORTANT : dessinée en CSS et non avec des caractères bloc, qui prennent toute la hauteur
 * de ligne et imposent une case de largeur par trait.
 * @param {{percent: number, cells?: number, label?: string}} props
 *   cells = longueur maximale, en caractères ; label remplace le pourcentage affiché.
 */
/**
 * @param {{percent: number, cells?: number, label?: string, unit?: string}} props
 *   unit : mot après le libellé (« projets »), masqué sur mobile où la ligne n'a pas la place.
 */
export function Bar({ percent, cells = BAR_CELLS, label, unit }) {
  return (
    <span className="bar" aria-label={label ? [label, unit].filter(Boolean).join(' ') : `${percent} %`} role="img">
      <span className="dim" aria-hidden="true">[</span>
      <span className="bar-track" style={{ '--cells': cells }} aria-hidden="true">
        <span className="bar-fill" style={{ width: `${percent}%` }} />
      </span>
      <span className="dim" aria-hidden="true">]</span>
      <span aria-hidden="true">
        {label ? ` ${label}` : ` ${String(percent).padStart(3)}%`}
        {unit && <span className="bar-unit"> {unit}</span>}
      </span>
    </span>
  );
}

// Points braille qui tournent, comme dans les outils en ligne de commande (npm, ora…).
const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
const SPINNER_MS = 80;

function Spinner() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame((f) => (f + 1) % SPINNER_FRAMES.length), SPINNER_MS);
    return () => clearInterval(timer);
  }, []);
  return SPINNER_FRAMES[frame];
}

/**
 * État d'une tâche, sur 4 caractères comme « [OK] » : pendant le chargement, des points
 * qui tournent entre crochets, puis [OK]. La largeur fixe évite que le texte saute à la fin.
 * IMPORTANT : le caractère braille est centré dans une case de 2ch, car s'il manque à la police
 * de code, celle de secours peut avoir une autre largeur.
 */
export function Status({ isDone }) {
  if (isDone) return <span className="green">[OK]</span>;
  return (
    <span className="status-busy" role="img" aria-label={t().running}>
      <span className="dim" aria-hidden="true">[</span>
      <span className="spinner-slot purple" aria-hidden="true"><Spinner /></span>
      <span className="dim" aria-hidden="true">]</span>
    </span>
  );
}
