import { useState } from 'react';
import { CONTACT } from './data.js';
import { t } from './i18n.js';
import { track } from './stats.js';

// Adresse du formulaire Formspree (https://formspree.io/f/xxxx), fournie au build.
// IMPORTANT : un site statique ne peut pas envoyer d'e-mail lui-même ; Formspree reçoit le message et le transfère
// par mail. Cette adresse n'est pas un secret (elle finit de toute façon dans le HTML) : l'anti-spam se règle
// chez Formspree. Vide = repli sur la messagerie du visiteur (mailto pré-rempli), pour que le bouton marche quand même.
export const CONTACT_FORM_URL = import.meta.env.VITE_CONTACT_URL ?? '';

const EMAIL = CONTACT.find((c) => c.url.startsWith('mailto:'))?.text ?? '';
const MAX_MESSAGE = 2000;
const EMPTY = { name: '', email: '', whatsapp: '', message: '' };

// Numéro au format international, tolérant aux espaces, tirets et parenthèses : +261 34 12 345 67.
const WHATSAPP_PATTERN = '\\+?[0-9][0-9 ()\\-]{5,19}';

/** Ouvre la messagerie du visiteur avec le message déjà rédigé (repli sans Formspree, ou après une erreur). */
function mailtoUrl({ name, email, whatsapp, message }) {
  const body = `${message}\n\n— ${name}\n${email}${whatsapp ? `\nWhatsApp : ${whatsapp}` : ''}`;
  return `mailto:${EMAIL}?subject=${encodeURIComponent(t().formSubject(name))}&body=${encodeURIComponent(body)}`;
}

/**
 * Formulaire de message façon terminal, affiché par `contact`.
 * Nom, e-mail et message obligatoires ; WhatsApp facultatif, pour ne pas décourager ceux qui n'en ont pas.
 */
export function ContactForm() {
  const [fields, setFields] = useState(EMPTY);
  // idle | sending | sent | mailto | error
  const [status, setStatus] = useState('idle');
  const isSending = status === 'sending';

  const update = (key) => (event) => setFields((f) => ({ ...f, [key]: event.target.value }));

  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!CONTACT_FORM_URL) {
      window.location.href = mailtoUrl(fields);
      setStatus('mailto');
      return;
    }
    setStatus('sending');
    try {
      const data = new FormData(form);
      data.set('_subject', t().formSubject(fields.name));
      const response = await fetch(CONTACT_FORM_URL, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setFields(EMPTY);
      setStatus('sent');
      // Seul l'événement est compté (« un message envoyé »), jamais son contenu.
      track('contact-form-sent', { isEvent: true, title: 'Formulaire de contact envoyé' });
    } catch (error) {
      console.error('Envoi du formulaire de contact :', error);
      setStatus('error');
    }
  }

  const field = (key, label, input) => (
    <label className="form-row">
      <span className="form-label">{label}</span>
      <span className="form-arrow" aria-hidden="true">›</span>
      {/* Enveloppe : sur écran tactile, le champ y est réduit (voir styles.css) sans déborder. */}
      <span className="form-field">{input}</span>
    </label>
  );

  return (
    <form className="contact-form" onSubmit={send}>
      <p className="form-title">{t().formTitle}</p>
      {field('name', t().formName,
        <input name="name" required maxLength={80} autoComplete="name" value={fields.name} onChange={update('name')} disabled={isSending} />)}
      {field('email', t().formEmail,
        <input name="email" type="email" required maxLength={120} autoComplete="email" value={fields.email} onChange={update('email')} disabled={isSending} />)}
      {field('whatsapp', t().formWhatsapp,
        <input name="whatsapp" type="tel" inputMode="tel" pattern={WHATSAPP_PATTERN} maxLength={20} autoComplete="tel"
          placeholder={t().formOptional} title={t().formWhatsappHint} value={fields.whatsapp} onChange={update('whatsapp')} disabled={isSending} />)}
      {field('message', t().formMessage,
        <textarea name="message" required rows={4} maxLength={MAX_MESSAGE} value={fields.message} onChange={update('message')} disabled={isSending} />)}
      {/* Piège à robots (_gotcha) : invisible pour un humain, Formspree ignore l'envoi s'il est rempli. */}
      <input className="form-trap" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="form-footer">
        <button type="submit" className="action primary" disabled={isSending}>{isSending ? t().formSending : t().formSend}</button>
        <span className="form-count dim">{fields.message.length}/{MAX_MESSAGE}</span>
      </p>
      <p className={`form-status ${status === 'error' ? 'error' : 'green'}`} role="status">
        {status === 'sent' && t().formSent}
        {status === 'mailto' && t().formMailto}
        {status === 'error' && (
          <>
            {t().formError} <a href={mailtoUrl(fields)}>{t().formErrorLink}</a>
          </>
        )}
      </p>
    </form>
  );
}
