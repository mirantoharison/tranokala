// Client du chat de Koto. Le Worker (worker/koto.js) détient la clé OpenAI ; le site n'a que son adresse.

/** Adresse du Worker, fixée au build (VITE_KOTO_URL). Vide = chat indisponible. */
export const KOTO_URL = (import.meta.env.VITE_KOTO_URL ?? '').replace(/\/+$/, '');

// Évènements entre le terminal (App) et la mascotte (Mascot), qui ne se connaissent pas :
// le terminal annonce quand Koto réfléchit, la mascotte demande l'ouverture du chat au clic.
export const KOTO_BUSY_EVENT = 'koto:busy';
export const KOTO_OPEN_EVENT = 'koto:open';

/** @param {boolean} isBusy */
export const announceBusy = (isBusy) => window.dispatchEvent(new CustomEvent(KOTO_BUSY_EVENT, { detail: isBusy }));

/** Erreur dont le statut HTTP choisit le message affiché (429 = trop de messages…). */
export class KotoError extends Error {
  /** @param {number} status 0 = réseau injoignable */
  constructor(status) {
    super(`koto ${status}`);
    this.status = status;
  }
}

/**
 * Envoie la conversation et livre la réponse au fil de l'eau.
 * @param {{role: 'user'|'assistant', content: string}[]} messages historique, dernière entrée = question
 * @param {'fr'|'en'} lang langue de l'interface
 * @param {(text: string) => void} onText reçoit le texte complet reçu jusqu'ici
 * @param {AbortSignal} signal pour couper la réponse (exit, nouvelle question)
 * @returns {Promise<string>} réponse complète
 */
export async function askKoto(messages, lang, onText, signal) {
  let response;
  try {
    response = await fetch(`${KOTO_URL}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, lang }),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new KotoError(0);
  }
  if (!response.ok || !response.body) throw new KotoError(response.status);

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
  return text;
}
