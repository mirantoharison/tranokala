// Polices proposées par la commande `font`, toutes libres (licence OFL) et servies par le site lui-même.
// IMPORTANT : auto-hébergées via @fontsource plutôt que « Cascadia Code » installée sur la machine :
// cette dernière n'existe que sous Windows, et les visiteurs sur Mac ou Linux voyaient une police de repli.
// Importer toutes les @font-face ne coûte rien : le navigateur ne télécharge que la police réellement utilisée.
import '@fontsource-variable/cascadia-code';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/geist-mono';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/700.css';
import '@fontsource/commit-mono/400.css';
import '@fontsource/commit-mono/700.css';
import '@fontsource/departure-mono/400.css';

const FALLBACK = 'Consolas, Menlo, monospace';

/**
 * Nom court (argument de `font`) → famille CSS et description affichée (par langue).
 * La première entrée est la police par défaut.
 */
export const FONTS = {
  cascadia: { family: 'Cascadia Code Variable', note: { fr: 'celle du Terminal Windows, ronde et lisible', en: 'the Windows Terminal font, round and readable' } },
  jetbrains: { family: 'JetBrains Mono Variable', note: { fr: 'grande hauteur de x, très nette en petit', en: 'tall x-height, very crisp at small sizes' } },
  geist: { family: 'Geist Mono Variable', note: { fr: 'moderne et sobre, lettres étroites', en: 'modern and plain, narrow letters' } },
  plex: { family: 'IBM Plex Mono', note: { fr: 'esprit machine à écrire, plus de caractère', en: 'typewriter feel, more character' } },
  commit: { family: 'Commit Mono', note: { fr: 'neutre, faite pour ne pas fatiguer les yeux', en: 'neutral, made to be easy on the eyes' } },
  departure: { family: 'Departure Mono', note: { fr: 'pixel, assortie à la bannière (rétro)', en: 'pixel font matching the banner (retro)' } },
};

export const FONT_NAMES = Object.keys(FONTS);

/** Valeur complète de `font-family` pour un nom court, avec repli système. */
export function fontStack(name) {
  return `'${FONTS[name].family}', ${FALLBACK}`;
}
