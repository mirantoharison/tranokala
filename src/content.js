import { PROFILE, PROJECTS } from './data.js';
import { PROFILE_EN, PROJECTS_EN } from './data.en.js';

/** Garde la valeur traduite si elle est renseignée, sinon le texte français d'origine. */
const pick = (translated, original) => (translated === undefined || translated === '' ? original : translated);

/**
 * Profil dans la langue demandée. Localisation et disponibilité : si seule la version française
 * est remplie, elle sert aussi en anglais plutôt que de disparaître.
 * @param {'fr'|'en'} lang
 */
export function getProfile(lang) {
  if (lang !== 'en') return PROFILE;
  return Object.fromEntries(Object.entries(PROFILE).map(([key, value]) => [key, pick(PROFILE_EN[key], value)]));
}

/**
 * Projets dans la langue demandée (textes et légendes des captures).
 * @param {'fr'|'en'} lang
 */
export function getProjects(lang) {
  if (lang !== 'en') return PROJECTS;
  return PROJECTS.map((project) => {
    const en = PROJECTS_EN[project.id] ?? {};
    return {
      ...project,
      title: pick(en.title, project.title),
      description: pick(en.description, project.description),
      goal: pick(en.goal, project.goal),
      features: pick(en.features, project.features),
      tech: pick(en.tech, project.tech),
      shots: project.shots?.map((shot, i) => ({ ...shot, caption: pick(en.captions?.[i], shot.caption) })),
    };
  });
}
