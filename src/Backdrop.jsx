import { useEffect, useState } from 'react';
import { drawBaobab } from './baobab.js';

// Décor derrière le terminal : ciel étoilé, allée de baobabs en art ASCII et effet d'écran CRT.
// IMPORTANT : purement décoratif (aria-hidden, aucun clic) et très atténué, pour ne jamais gêner la lecture ;
// le terminal a son propre fond opaque sur grand écran, donc le décor ne se voit que dans les marges.

// Allée de baobabs en art ASCII (baobab.js) : une rangée par côté, du bord de l'écran vers le centre.
// Deux rangées par côté (fond et premier plan). Chaque arbre a sa graine, donc sa silhouette.
// size = taille de police (px) ; shift = écart (px) qui casse la régularité de l'alignement.
// IMPORTANT : on aligne plus d'arbres qu'il n'en faut sur un écran moyen ; ceux qui débordent passent sous
// le terminal, qui les cache. Les écrans larges voient donc une allée plus longue, sans calcul de largeur.
const FRONT = [
  { size: 6.2, cols: 64, rows: 46, shift: -10 },
  { size: 4.4, cols: 56, rows: 38, shift: -6 },
  { size: 5.4, cols: 60, rows: 42, shift: -12 },
  { size: 3.8, cols: 52, rows: 36, shift: -4 },
  { size: 5.8, cols: 62, rows: 44, shift: -14 },
  { size: 4.2, cols: 54, rows: 38, shift: -6 },
  { size: 5, cols: 58, rows: 40, shift: -10 },
  { size: 3.6, cols: 52, rows: 36, shift: -4 },
];
// Rangée du fond : petits arbres pâles, posés plus haut (l'horizon), décalés par rapport au premier plan.
const BACK = Array.from({ length: 12 }, (_, i) => ({ size: 2.4 + (i % 3) * 0.4, cols: 54, rows: 38, shift: 6 + (i % 4) * 5 }));

const makeRow = (layout, firstSeed) => layout.map((tree, i) => {
  const seed = firstSeed + i * 13;
  return { ...tree, seed, art: drawBaobab(seed, tree.cols, tree.rows) };
});
// IMPORTANT : calculées à la demande, pas au chargement du module. 40 arbres coûtent ~60 ms sur un PC,
// bien plus sur un téléphone d'entrée de gamme, où ils sont de toute façon masqués (moins de 900 px).
const makeRows = () => [
  { name: 'back', side: 'left', trees: makeRow(BACK, 301) },
  { name: 'back', side: 'right', trees: makeRow(BACK, 509) },
  { name: 'front', side: 'left', trees: makeRow(FRONT, 11) },
  { name: 'front', side: 'right', trees: makeRow(FRONT, 68) },
];
let rowsCache = null;

// Étoiles à des places fixes (générateur pseudo-aléatoire à graine) : le ciel ne change pas à chaque visite.
function makeStars(count) {
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => ({
    left: next() * 100, top: next() * 70, size: next() < 0.8 ? 2 : 3, isTwinkling: i % 4 === 0, delay: next() * 6,
  }));
}
const STARS = makeStars(70);

/** Rangées de baobabs, seulement sur grand écran et après le premier affichage du terminal. */
function useBaobabRows() {
  const [rows, setRows] = useState(rowsCache ?? []);
  useEffect(() => {
    if (rowsCache || !window.matchMedia('(min-width: 900px)').matches) return;
    rowsCache = makeRows();
    setRows(rowsCache);
  }, []);
  return rows;
}

export default function Backdrop() {
  const rows = useBaobabRows();
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="stars">
        {STARS.map((s, i) => (
          <span key={i} className={s.isTwinkling ? 'twinkle' : ''}
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }} />
        ))}
      </div>
      <div className="baobabs">
        {rows.map((row) => (
          <div key={`${row.name}-${row.side}`} className={`baobab-row baobab-${row.side} baobab-${row.name}`}>
            {row.trees.map((tree) => (
              <pre key={tree.seed} style={{ fontSize: tree.size, lineHeight: `${tree.size}px`, marginInline: `${tree.shift / 2}px` }}>
                {tree.art}
              </pre>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
