import { BANNER } from './data.js';
import { getProfile } from './content.js';
import { getCurrentLang } from './i18n.js';
import Mascot from './Mascot.jsx';

// Police 5×5 maison : un dessin vectoriel reste net à toutes les tailles,
// alors qu'une bannière en caractères ASCII se casse sur mobile.
const FONT = {
  A: '01110 10001 11111 10001 10001', B: '11110 10001 11110 10001 11110', C: '01111 10000 10000 10000 01111',
  D: '11110 10001 10001 10001 11110', E: '11111 10000 11110 10000 11111', F: '11111 10000 11110 10000 10000',
  G: '01111 10000 10011 10001 01111', H: '10001 10001 11111 10001 10001', I: '11111 00100 00100 00100 11111',
  J: '00111 00010 00010 10010 01100', K: '10001 10010 11100 10010 10001', L: '10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10001 10001', N: '10001 11001 10101 10011 10001', O: '01110 10001 10001 10001 01110',
  P: '11110 10001 11110 10000 10000', Q: '01110 10001 10101 10010 01101', R: '11110 10001 11110 10010 10001',
  S: '01111 10000 01110 00001 11110', T: '11111 00100 00100 00100 00100', U: '10001 10001 10001 10001 01110',
  V: '10001 10001 10001 01010 00100', W: '10001 10001 10101 11011 10001', X: '10001 01010 00100 01010 10001',
  Y: '10001 01010 00100 00100 00100', Z: '11111 00010 00100 01000 11111',
};

// NFD + filtre : « é » devient « E » au lieu de disparaître.
const LETTERS = BANNER.normalize('NFD').toUpperCase().split('').filter((c) => FONT[c]);

// Pixels allumés fusionnés en segments horizontaux : des carrés isolés laissent voir
// de fines coutures d'anticrénelage entre eux.
const RUNS = LETTERS.flatMap((letter, i) =>
  FONT[letter].split(' ').flatMap((row, y) =>
    [...row.matchAll(/1+/g)].map((m) => ({ x: i * 6 + m.index, y, width: m[0].length }))));
const WIDTH = Math.max(1, LETTERS.length * 6 - 1);

// Pixels plus hauts que larges : des lettres élancées, plus proches d'une police d'affiche.
const ROW_H = 1.3;
const HEIGHT = 5 * ROW_H;
// Contours fantômes décalés en diagonale, du plus lointain au plus proche.
const ECHO_STEPS = [0.66, 0.44, 0.22];
const PAD = 0.9; // marge pour les contours, qui débordent du mot
const BOX = { x: -PAD, y: -PAD, width: WIDTH + PAD * 2, height: HEIGHT + PAD * 2 };

function Letters({ dx = 0, dy = 0 }) {
  return RUNS.map((r) => (
    <rect key={`${r.x}-${r.y}`} x={r.x + dx} y={r.y * ROW_H + dy} width={r.width} height={ROW_H} />
  ));
}

export default function Banner() {
  return (
    <div className="banner">
      <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.width} ${BOX.height}`} role="img" aria-label={BANNER}>
        <defs>
          {/* Diagonale haut-gauche → bas-droite, un seul dégradé pour tout le mot. */}
          <linearGradient id="banner-gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={WIDTH} y2={HEIGHT}>
            <stop offset="0" style={{ stopColor: 'var(--banner-1)' }} />
            <stop offset="0.5" style={{ stopColor: 'var(--banner-2)' }} />
            <stop offset="1" style={{ stopColor: 'var(--banner-3)' }} />
          </linearGradient>
          {/* Contour seul : on grossit la forme puis on retire l'original, il ne reste qu'un liseré.
              Un stroke par rectangle tracerait aussi les coutures internes entre segments. */}
          <filter id="banner-outline" filterUnits="userSpaceOnUse" {...BOX}>
            <feMorphology in="SourceAlpha" operator="dilate" radius="0.07" result="grown" />
            <feComposite in="grown" in2="SourceAlpha" operator="out" result="ring" />
            <feFlood style={{ floodColor: 'var(--banner-echo)' }} />
            <feComposite in2="ring" operator="in" />
          </filter>
        </defs>
        {ECHO_STEPS.map((d) => (
          <g key={d} filter="url(#banner-outline)" className="banner-echo"><Letters dx={d} dy={d} /></g>
        ))}
        <g fill="url(#banner-gradient)" shapeRendering="crispEdges"><Letters /></g>
      </svg>
      <p className="banner-tag"><span className="dim">{getProfile(getCurrentLang()).role}</span></p>
      <Mascot />
    </div>
  );
}
