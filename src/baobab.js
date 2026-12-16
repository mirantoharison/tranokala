// Baobabs en art ASCII, générés : chaque graine donne un arbre différent (tronc, branches, feuillage).
// Le dessin est une carte de densité convertie en caractères, du plus clair au plus plein : plus la zone
// est éclairée, plus le caractère est « chargé ». Lumière venant de la gauche, comme un soleil couchant.

// Du vide au plein. IMPORTANT : en texte clair sur fond sombre, un caractère dense paraît plus lumineux.
const RAMP = ' .,:;<cC$J';
// Une cellule de police à chasse fixe est environ 0,6 fois plus large que haute : on travaille en unités
// « carrées » pour que les branches gardent leurs angles et le tronc sa rondeur.
const CELL_RATIO = 0.6;

/** Générateur pseudo-aléatoire à graine (mulberry32) : même graine, même arbre, à chaque visite. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Dessine un baobab.
 * @param {number} seed graine : change la silhouette
 * @param {number} cols largeur en caractères
 * @param {number} rows hauteur en lignes
 * @returns {string} lignes séparées par « \n »
 */
export function drawBaobab(seed, cols = 64, rows = 44) {
  const rand = random(seed);
  const between = (min, max) => min + rand() * (max - min);
  const width = cols * CELL_RATIO;
  const density = Array.from({ length: rows }, () => new Float32Array(cols));
  const plot = (col, row, value) => {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (value > density[row][col]) density[row][col] = value;
  };

  // Tronc : renflé au milieu (la « bouteille » du baobab), évasé au pied, sommet vers 40-50 % de la hauteur.
  const centerX = width / 2 + between(-1.5, 1.5);
  const trunkTop = Math.round(rows * between(0.38, 0.5));
  const baseHalf = width * between(0.09, 0.12);
  const bulge = width * between(0.03, 0.07);
  const lean = between(-0.08, 0.08);
  const halfAt = (row) => {
    const t = (row - trunkTop) / (rows - 1 - trunkTop);
    const flare = t > 0.9 ? (t - 0.9) * width * 0.5 : 0;
    return baseHalf + bulge * Math.sin(Math.PI * t) + flare;
  };
  for (let row = trunkTop; row < rows; row++) {
    const half = halfAt(row);
    const middle = centerX + lean * (rows - row);
    for (let col = 0; col < cols; col++) {
      const u = ((col + 0.5) * CELL_RATIO - middle) / half;
      if (Math.abs(u) > 1) continue;
      // Éclairage d'un cylindre par une lumière en haut à gauche, plus une écorce striée verticalement.
      const normal = Math.sqrt(1 - u * u);
      const light = Math.max(0, -0.6 * u + 0.8 * normal);
      const bark = Math.sin(col * 1.7 + seed) * 0.06;
      plot(col, row, 0.18 + 0.78 * light + bark);
    }
  }

  // Branches : quelques grosses branches qui partent du sommet en éventail, puis se divisent en rameaux.
  const topX = centerX + lean * (rows - trunkTop);
  const topHalf = halfAt(trunkTop);
  function branch(x, y, angle, length, radius, depth) {
    const endX = x + Math.sin(angle) * length;
    const endY = y - Math.cos(angle) * length;
    const steps = Math.ceil(length * 3);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Légère courbure vers le haut : les branches du baobab se redressent.
      const px = x + (endX - x) * t;
      const py = y + (endY - y) * t - Math.sin(Math.PI * t) * length * 0.08;
      const r = radius * (1 - t * 0.45);
      for (let row = Math.floor(py - r - 1); row <= Math.ceil(py + r + 1); row++) {
        for (let col = Math.floor((px - r - 1) / CELL_RATIO); col <= Math.ceil((px + r + 1) / CELL_RATIO); col++) {
          const dx = (col + 0.5) * CELL_RATIO - px;
          const dy = row + 0.5 - py;
          const distance = Math.hypot(dx, dy);
          if (distance <= r + 0.35) plot(col, row, 0.45 + 0.35 * Math.max(0, -dx / (r + 0.35)) + 0.12);
        }
      }
    }
    if (depth === 0) {
      // Bout de rameau : petite touffe de feuilles, clairsemée.
      const tuft = between(1.2, 2.6);
      for (let row = Math.floor(endY - tuft * 1.4); row <= Math.ceil(endY + tuft); row++) {
        for (let col = Math.floor((endX - tuft * 1.6) / CELL_RATIO); col <= Math.ceil((endX + tuft * 1.6) / CELL_RATIO); col++) {
          const dx = ((col + 0.5) * CELL_RATIO - endX) / 1.6;
          const dy = row + 0.5 - endY;
          if (Math.hypot(dx, dy) <= tuft && rand() < 0.7) plot(col, row, between(0.2, 0.5));
        }
      }
      return;
    }
    const forks = rand() < 0.5 ? 2 : 3;
    for (let i = 0; i < forks; i++) {
      const spread = (i - (forks - 1) / 2) * between(0.35, 0.6);
      branch(endX, endY, angle * 0.7 + spread, length * between(0.5, 0.7), Math.max(0.35, radius * 0.55), depth - 1);
    }
  }
  const mainCount = 4 + Math.floor(rand() * 3);
  for (let i = 0; i < mainCount; i++) {
    const t = mainCount === 1 ? 0.5 : i / (mainCount - 1);
    const angle = (t - 0.5) * between(2.2, 2.8) + between(-0.12, 0.12);
    const startX = topX + (t - 0.5) * topHalf * 1.4;
    const length = trunkTop * between(0.42, 0.6) * (1 - Math.abs(t - 0.5) * 0.5);
    branch(startX, trunkTop + 1, angle, length, topHalf * between(0.3, 0.42), 2);
  }

  // Densité → caractères, avec un léger grain pour que deux zones égales ne fassent pas d'aplats.
  return density.map((line) => Array.from(line, (d) => {
    if (d <= 0) return ' ';
    const grain = d + (rand() - 0.5) * 0.12;
    return RAMP[Math.min(RAMP.length - 1, Math.max(1, Math.round(grain * (RAMP.length - 1))))];
  }).join('').replace(/\s+$/, '')).join('\n');
}
