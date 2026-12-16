import { useEffect, useRef, useState } from 'react';
import { KOTO_BUSY_EVENT, KOTO_OPEN_EVENT } from './koto.js';
import { t } from './i18n.js';

// Petit maki (lémurien de Madagascar) en pixel art, posé sur le bord bas de la bannière.
// IMPORTANT : dessiné en grilles de caractères plutôt qu'en image : il suit les couleurs du thème
// (variables CSS) et reste net à toutes les tailles.
//   G fourrure   W visage / ventre   K masque et nez   O œil (cligne)
const BODY = [
  '.G........G.',
  '.GG......GG.',
  '.GGGGGGGGGG.',
  'GGWWWWWWWWGG',
  'GWKKWWWWKKWG',
  'GWKOWWWWOKWG',
  'GWKKWWWWKKWG',
  '.GWWWKKWWWG.',
  '..GWWWWWWG..',
  '...GGGGGG...',
  '..GGGGGGGG..',
  '.GGWWWWWWGG.',
  '.GGWWWWWWGG.',
  '.GGG.GG.GGG.',
];

// Queue annelée noir / blanc, en deux images : la pointe bascule d'une colonne pour l'onduler.
//   T anneau clair   N anneau sombre
const TAIL_A = [
  '.............NN.',
  '.............NN.',
  '.............TT.',
  '.............TT.',
  '.............NN.',
  '.............NN.',
  '.............TT.',
  '.............TT.',
  '.............NN.',
  '.............NN.',
  '............TT..',
  '...........TT...',
];
const TAIL_B = TAIL_A.map((row, y) => (y < 2 ? `.${row.slice(0, -1)}` : row));

// --- Accessoires des actions (même repère que le corps) ---

// Livre ouvert tenu à deux mains devant le ventre. IMPORTANT : la couverture encadre les pages,
// sinon le blanc des pages se fond dans celui du ventre. L'image B tourne la page (texte changé).
//   C couverture   W page   L lignes de texte   G mains posées sur le livre
const BOOK_A = [
  '.CCCCCCCCCC',
  '.CWLLCCLLWC',
  '.GLWLCCLWLG',
  '.CCCCCCCCCC',
];
const BOOK_B = [
  '.CCCCCCCCCC',
  '.CLLWCCWWWC',
  '.GWLLCCWWWG',
  '.CCCCCCCCCC',
];
const BOOK_TOP = 9;

// Balle qui rebondit sur la tête, entre les oreilles.   B balle   H reflet
const BALL = ['.HB.', 'BBBB', 'BBBB', '.BB.'];
const BALL_TOP = -2;

// « z » du sommeil, au-dessus de la queue.   Z
const ZED = ['ZZZZ', '..Z.', '.Z..', 'ZZZZ'];
const ZED_SMALL = ['ZZZ', '.Z.', 'ZZZ'];

const COLS = 16;
const ROWS = BODY.length;
const FILL = {
  G: 'var(--m-fur)', W: 'var(--m-light)', K: 'var(--m-dark)', T: 'var(--m-light)', N: 'var(--m-dark)',
  O: 'var(--m-eye)', C: 'var(--m-book)', L: 'var(--m-dark)', B: 'var(--m-ball)', H: 'var(--m-light)', Z: 'var(--m-fur)',
};

/**
 * Convertit une grille en rectangles, un par suite de pixels identiques sur une ligne
 * (moins de coutures d'anticrénelage que des carrés isolés, comme pour la bannière).
 * @param {string[]} grid
 * @param {{top?: number, left?: number, chars?: string}} [options] position et caractères à dessiner
 */
function pixels(grid, { top = 0, left = 0, chars } = {}) {
  return grid.flatMap((row, y) =>
    [...row.matchAll(/(.)\1*/g)]
      .filter((m) => m[1] !== '.' && (!chars || chars.includes(m[1])))
      .map((m) => (
        <rect key={`${top + y}-${left + m.index}`} x={left + m.index} y={top + y} width={m[0].length} height={1} fill={FILL[m[1]]} />
      )));
}

const HEAD_ROWS = 10; // les lignes 0 à 9 forment la tête, qui hoche indépendamment du corps

// Durée de chaque action (ms). Entre deux, le maki reste au repos un moment tiré au hasard.
const ACTIONS = { read: 9000, ball: 5600, sleep: 10000, look: 3200 };
const IDLE_MIN_MS = 4000;
const IDLE_MAX_MS = 8000;

/** Action suivante, jamais deux fois la même de suite. @param {string} previous */
function pickAction(previous) {
  const choices = Object.keys(ACTIONS).filter((a) => a !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

export default function Mascot() {
  const [action, setAction] = useState('idle');
  const [isHopping, setIsHopping] = useState(false);
  // Pendant que Koto prépare une réponse dans le chat, il plonge dans son livre.
  const [isThinking, setIsThinking] = useState(false);
  const lastAction = useRef('');

  useEffect(() => {
    const onBusy = (event) => setIsThinking(event.detail);
    window.addEventListener(KOTO_BUSY_EVENT, onBusy);
    return () => window.removeEventListener(KOTO_BUSY_EVENT, onBusy);
  }, []);

  // Enchaînement repos → action → repos… Rien ne se lance si le visiteur a demandé moins d'animations.
  useEffect(() => {
    if (isThinking || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const isIdle = action === 'idle';
    const delay = isIdle ? IDLE_MIN_MS + Math.random() * (IDLE_MAX_MS - IDLE_MIN_MS) : ACTIONS[action];
    const timer = setTimeout(() => {
      if (!isIdle) return setAction('idle');
      lastAction.current = pickAction(lastAction.current);
      setAction(lastAction.current);
    }, delay);
    return () => clearTimeout(timer);
  }, [action, isThinking]);

  // Un clic le fait sauter (s'il dormait, il se réveille d'abord) et ouvre la discussion dans le terminal.
  function poke() {
    if (action === 'sleep') setAction('idle');
    setIsHopping(true);
    window.dispatchEvent(new CustomEvent(KOTO_OPEN_EVENT));
  }

  // Décoratif pour les lecteurs d'écran : la discussion reste accessible par la commande `koto`.
  return (
    <svg
      className={`mascot is-${isThinking ? 'read' : action}${isHopping ? ' hop' : ''}`}
      viewBox={`0 0 ${COLS} ${ROWS}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      onClick={poke}
      onAnimationEnd={(e) => { if (e.animationName === 'mascot-hop') setIsHopping(false); }}
    >
      <title>{t().kotoTooltip}</title>
      <g className="mascot-tail-a">{pixels(TAIL_A, { top: 1 })}</g>
      <g className="mascot-tail-b">{pixels(TAIL_B, { top: 1 })}</g>
      <g>{pixels(BODY.slice(HEAD_ROWS), { top: HEAD_ROWS })}</g>
      <g className="mascot-head">
        {pixels(BODY.slice(0, HEAD_ROWS), { chars: 'GWK' })}
        {/* Sous l'œil, un pixel de masque : quand l'œil s'éteint, le maki a l'air de cligner. */}
        <g fill="var(--m-dark)"><rect x="3" y="5" width="1" height="1" /><rect x="8" y="5" width="1" height="1" /></g>
        {/* Deux groupes : l'un déplace le regard (lecture, balle…), l'autre gère le clignement. */}
        <g className="mascot-gaze"><g className="mascot-eyes">{pixels(BODY.slice(0, HEAD_ROWS), { chars: 'O' })}</g></g>
      </g>

      <g className="mascot-prop mascot-book">
        <g className="mascot-page-a">{pixels(BOOK_A, { top: BOOK_TOP })}</g>
        <g className="mascot-page-b">{pixels(BOOK_B, { top: BOOK_TOP })}</g>
      </g>
      <g className="mascot-prop mascot-ball">{pixels(BALL, { top: BALL_TOP, left: 4 })}</g>
      <g className="mascot-prop mascot-zzz">
        <g className="mascot-z1">{pixels(ZED, { top: -6, left: 4 })}</g>
        <g className="mascot-z2">{pixels(ZED_SMALL, { top: -10, left: 9 })}</g>
      </g>
    </svg>
  );
}
