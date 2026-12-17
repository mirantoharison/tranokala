import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { t } from './i18n.js';

// IMPORTANT : `base: './'` dans vite.config.js — on préfixe par BASE_URL plutôt que d'écrire « /shots/… »,
// sinon les images casseraient dès que le site est servi depuis un sous-dossier.
const SHOTS_BASE = `${import.meta.env.BASE_URL}shots/`;

/**
 * Vignette d'une capture : « haika/01-x.webp » → « …/shots/haika/thumbs/01-x.webp » (480 px de large,
 * scripts/make-thumbs.py). La visionneuse garde l'image d'origine.
 * @param {string} file chemin relatif à public/shots/
 */
export function thumbUrl(file) {
  return SHOTS_BASE + file.replace(/([^/]+)$/, 'thumbs/$1');
}
// Paliers de zoom de la visionneuse ; 1 = l'image entière tient dans le cadre.
const ZOOM_STEPS = [1, 1.5, 2, 3, 4];
// Pas de ZOOM_STEPS.at(-1) : Array.prototype.at manque aux navigateurs mobiles un peu anciens,
// et l'erreur faisait disparaître toute la visionneuse.
const ZOOM_MAX = ZOOM_STEPS[ZOOM_STEPS.length - 1];

/**
 * Captures d'écran d'un projet : une grille sur toute la largeur (une bande qui défile
 * horizontalement si le terminal est étroit), et une visionneuse plein écran au clic.
 *
 * La visionneuse est un <dialog> natif ouvert en modal : Échap, le piège du focus et
 * l'inertie du reste de la page sont fournis par le navigateur, pas réécrits à la main.
 *
 * @param {{ items: { file: string, caption: string }[] }} props
 *   `file` est relatif à public/shots/ (ex. « haika/01-fiche-appel.webp »).
 */
export function Shots({ items }) {
  const [index, setIndex] = useState(null);
  const dialogRef = useRef(null);
  const isOpen = index !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      // showModal() donne le focus au premier bouton (←), qui s'afficherait encadré dès l'ouverture :
      // on le pose sur l'image (tabIndex -1), les flèches et Échap restent captés par le <dialog>.
      dialog.querySelector('img')?.focus();
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // Filet de sécurité : toute autre fermeture native remet aussi l'index à zéro. Les fermetures prévues
  // (esc, Échap, clic sur le fond) passent par close(), qui le fait elle-même : on ne dépend pas de
  // l'événement « close », absent dans certains navigateurs embarqués.
  useEffect(() => {
    const dialog = dialogRef.current;
    const onClose = () => setIndex(null);
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, []);

  // Navigation circulaire : après la dernière capture, on revient à la première.
  // Sens du dernier déplacement, pour que la capture suivante glisse du bon côté (styles.css) ;
  // null à l'ouverture : pas de glissement, la fenêtre a déjà son propre fondu.
  const [direction, setDirection] = useState(null);
  const move = (delta) => {
    setDirection(delta > 0 ? 'next' : 'prev');
    setIndex((i) => (i + delta + items.length) % items.length);
  };
  /**
   * Ferme la visionneuse et remet l'index à zéro tout de suite.
   * IMPORTANT : sans cette remise à zéro directe, un événement « close » manquant laissait l'index posé,
   * et un nouveau clic sur une vignette ne rouvrait plus rien.
   */
  const close = () => {
    dialogRef.current?.close();
    setIndex(null);
  };

  function onKeyDown(event) {
    // Échap : on ferme nous-mêmes (voir close) plutôt que de laisser le navigateur le faire.
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === '+' || event.key === '=') zoomIn();
    if (event.key === '-') zoomOut();
    if (event.key === '0') zoomTo(1);
  }

  // IMPORTANT : <main> redonne le focus à l'invite à chaque clic ; on coupe la remontée
  // pour que cliquer dans la visionneuse ne la vide pas de son focus.
  function onDialogClick(event) {
    event.stopPropagation();
    // Un clic sur le fond assombri a pour cible le <dialog> lui-même : on ferme.
    if (event.target === event.currentTarget) close();
  }

  const current = isOpen ? items[index] : null;

  // ---- Zoom de la visionneuse ----
  // IMPORTANT : le cadre a une taille fixe (styles.css) ; c'est l'image qui s'y adapte. À 1, elle tient
  // entière (taille « ajustée », calculée d'après sa taille réelle et celle du cadre) ; au-delà, elle
  // déborde et le cadre défile (molette, barres, ou glisser à la souris / au doigt).
  const stageRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(null); // { width, height } de l'image ajustée au cadre
  const pendingCenter = useRef(null); // centre de la vue à garder pendant un changement de zoom
  const drag = useRef(null);

  // Nouvelle capture : on revient à l'image entière.
  useEffect(() => { setZoom(1); }, [index]);

  /**
   * Taille de l'image ajustée au cadre.
   * IMPORTANT : on ne mesure que si le cadre est réellement affiché. Sur mobile, l'image (déjà en cache
   * grâce à la vignette) finissait de charger avant l'ouverture du <dialog> : cadre de 0 px, image
   * calculée à 0 × 0, donc invisible. On ignore cette mesure, et le ResizeObserver ci-dessous
   * remesure dès que le cadre prend sa vraie taille.
   */
  function measureFit() {
    const stage = stageRef.current;
    const img = stage?.querySelector('img');
    if (!img?.naturalWidth || !stage.clientWidth || !stage.clientHeight) return;
    const scale = Math.min(stage.clientWidth / img.naturalWidth, stage.clientHeight / img.naturalHeight);
    setFit({ width: img.naturalWidth * scale, height: img.naturalHeight * scale });
  }

  // Remesure à l'ouverture, à chaque capture et à chaque changement de taille du cadre
  // (rotation du téléphone, barre d'adresse mobile qui se replie…).
  useEffect(() => {
    if (!isOpen) return undefined;
    setFit(null);
    measureFit();
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => measureFit());
    observer.observe(stage);
    return () => observer.disconnect();
  }, [isOpen, index]);

  /** Change le zoom en gardant le même point de l'image au centre du cadre. */
  function zoomTo(next) {
    const stage = stageRef.current;
    const value = Math.min(ZOOM_MAX, Math.max(1, next));
    if (stage) {
      pendingCenter.current = {
        x: (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth,
        y: (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight,
      };
    }
    setZoom(value);
  }
  const zoomIn = () => zoomTo(ZOOM_STEPS.find((z) => z > zoom) ?? zoom);
  const zoomOut = () => zoomTo([...ZOOM_STEPS].reverse().find((z) => z < zoom) ?? 1);

  // Après le rendu au nouveau zoom : on replace la vue sur le point mémorisé.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const center = pendingCenter.current;
    if (!stage || !center) return;
    stage.scrollLeft = center.x * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTop = center.y * stage.scrollHeight - stage.clientHeight / 2;
    pendingCenter.current = null;
  }, [zoom]);

  // Glisser pour se déplacer dans l'image zoomée (souris ou doigt).
  function onPointerDown(event) {
    if (zoom === 1) return;
    const stage = stageRef.current;
    drag.current = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    stage.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event) {
    if (!drag.current) return;
    const stage = stageRef.current;
    stage.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
    stage.scrollTop = drag.current.top - (event.clientY - drag.current.y);
  }
  const onPointerUp = () => { drag.current = null; };

  return (
    <>
      {/* Vignettes de taille fixe, identique pour tous les projets (styles.css) : la capture s'y adapte. */}
      <div className="shots-frame">
        <div className="shots">
          {items.map((shot, i) => (
            <button key={shot.file} type="button" className="shot" onClick={() => { setDirection(null); setIndex(i); }} title={shot.caption}>
              <img src={thumbUrl(shot.file)} alt={shot.caption} loading="lazy" decoding="async" />
              <span className="dim">{String(i + 1).padStart(2, '0')} {shot.caption}</span>
            </button>
          ))}
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className="viewer"
        aria-label={t().shotsLabel}
        onKeyDown={onKeyDown}
        onClick={onDialogClick}
      >
        {current && (
          <figure>
            <div
              ref={stageRef}
              className={`viewer-stage${zoom > 1 ? ' is-zoomed' : ''}${direction === 'prev' ? ' from-left' : ''}${direction ? '' : ' is-opening'}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              // Double-clic : bascule entre l'image entière et un zoom ×2.
              onDoubleClick={() => zoomTo(zoom > 1 ? 1 : 2)}
            >
              <img
                key={current.file}
                src={SHOTS_BASE + current.file}
                alt={current.caption}
                tabIndex={-1}
                draggable={false}
                onLoad={measureFit}
                // Avant la mesure : plafonnée au cadre, pour ne jamais apparaître à sa taille réelle.
                style={fit ? { width: fit.width * zoom, height: fit.height * zoom } : { maxWidth: '100%', maxHeight: '100%' }}
              />
            </div>
            <figcaption>
              <button type="button" className="link" onClick={() => move(-1)} aria-label={t().shotPrev}>←</button>
              <span className="dim">[{index + 1}/{items.length}]</span>
              <span className="grow">{current.caption}</span>
              <span className="viewer-zoom">
                <button type="button" className="link" onClick={zoomOut} disabled={zoom === 1} aria-label={t().zoomOut}>−</button>
                <button type="button" className="link viewer-zoom-value" onClick={() => zoomTo(1)} title={t().zoomFit}>
                  {Math.round(zoom * 100)} %
                </button>
                <button type="button" className="link" onClick={zoomIn} disabled={zoom === ZOOM_MAX} aria-label={t().zoomIn}>+</button>
              </span>
              <button type="button" className="link" onClick={() => move(1)} aria-label={t().shotNext}>→</button>
              <button type="button" className="link dim" onClick={close}>esc</button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
