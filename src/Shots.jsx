import { useEffect, useRef, useState } from 'react';
import { t } from './i18n.js';

// IMPORTANT : `base: './'` dans vite.config.js — on préfixe par BASE_URL plutôt que d'écrire « /shots/… »,
// sinon les images casseraient dès que le site est servi depuis un sous-dossier.
const SHOTS_BASE = `${import.meta.env.BASE_URL}shots/`;

/**
 * Captures d'écran d'un projet : une bande de vignettes qui défile horizontalement,
 * et une visionneuse plein écran au clic.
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

  // Navigation circulaire : après la dernière capture, on revient à la première.
  const move = (delta) => setIndex((i) => (i + delta + items.length) % items.length);
  const close = () => dialogRef.current?.close();

  function onKeyDown(event) {
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  }

  // IMPORTANT : <main> redonne le focus à l'invite à chaque clic ; on coupe la remontée
  // pour que cliquer dans la visionneuse ne la vide pas de son focus.
  function onDialogClick(event) {
    event.stopPropagation();
    // Un clic sur le fond assombri a pour cible le <dialog> lui-même : on ferme.
    if (event.target === event.currentTarget) close();
  }

  const current = isOpen ? items[index] : null;

  return (
    <>
      <div className="shots">
        {items.map((shot, i) => (
          <button key={shot.file} type="button" className="shot" onClick={() => setIndex(i)} title={shot.caption}>
            <img src={SHOTS_BASE + shot.file} alt={shot.caption} loading="lazy" decoding="async" />
            <span className="dim">{String(i + 1).padStart(2, '0')} {shot.caption}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialogRef}
        className="viewer"
        aria-label={t().shotsLabel}
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        onClick={onDialogClick}
      >
        {current && (
          <figure>
            <img src={SHOTS_BASE + current.file} alt={current.caption} tabIndex={-1} />
            <figcaption>
              <button type="button" className="link" onClick={() => move(-1)} aria-label={t().shotPrev}>←</button>
              <span className="dim">[{index + 1}/{items.length}]</span>
              <span className="grow">{current.caption}</span>
              <button type="button" className="link" onClick={() => move(1)} aria-label={t().shotNext}>→</button>
              <button type="button" className="link dim" onClick={close}>esc</button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
