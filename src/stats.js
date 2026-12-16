// Statistiques de visite (GoatCounter) : sans cookie ni donnée personnelle, donc sans bandeau de consentement.
// Le script est ajouté au build par vite.config.js, seulement si VITE_STATS_URL est défini ; sinon ces
// fonctions ne font rien.
//
// IMPORTANT : le site est une seule page dont les « pages » sont dans le # de l'adresse (#projects/haika).
// GoatCounter ne compte que le chemin : on lui envoie donc chaque changement de # comme une page vue.

/** Compte une page vue ou un événement ; ignoré si le compteur n'est pas chargé (dev, bloqueur de pub). */
export function track(path, { isEvent = false, title } = {}) {
  // title absent = GoatCounter prend document.title ; un titre vide l'effacerait.
  window.goatcounter?.count?.({ path, event: isEvent, ...(title ? { title } : {}) });
}

/** Suit les changements de # : chaque commande-page (about, projects/haika…) compte comme une page vue. */
export function trackPages() {
  window.addEventListener('hashchange', () => track(location.pathname + location.hash));
}
