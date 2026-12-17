import { PROFILE, PROJECTS, EXPERIENCE, EDUCATION, TOOLS, METHOD } from './data.js';
import { PROFILE_EN, PROJECTS_EN, EXPERIENCE_EN, EDUCATION_EN, TOOL_GROUPS_EN, METHOD_EN } from './data.en.js';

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
      impact: pick(en.impact, project.impact),
      shots: project.shots?.map((shot, i) => ({ ...shot, caption: pick(en.captions?.[i], shot.caption) })),
    };
  });
}

/**
 * Entrées traduites champ par champ : une clé absente de la version anglaise garde le texte français.
 * @param {object[]} list entrées françaises, chacune avec un `id`
 * @param {Record<string, object>} translations textes anglais par id
 */
const translate = (list, translations) =>
  list.map((item) => {
    const en = translations[item.id] ?? {};
    return Object.fromEntries(Object.entries(item).map(([key, value]) => [key, key === 'id' ? value : pick(en[key], value)]));
  });

/** Parcours professionnel dans la langue demandée. @param {'fr'|'en'} lang */
export const getExperience = (lang) => (lang === 'en' ? translate(EXPERIENCE, EXPERIENCE_EN) : EXPERIENCE);

/** Méthode de travail dans la langue demandée. @param {'fr'|'en'} lang */
export const getMethod = (lang) => (lang === 'en' ? translate(METHOD, METHOD_EN) : METHOD);

/** Formation dans la langue demandée. @param {'fr'|'en'} lang */
export const getEducation = (lang) => (lang === 'en' ? translate(EDUCATION, EDUCATION_EN) : EDUCATION);

/** Outils sans compteur, groupes traduits. @param {'fr'|'en'} lang @returns {[string, string[]][]} */
export const getTools = (lang) => Object.entries(TOOLS).map(([group, items]) => [lang === 'en' ? pick(TOOL_GROUPS_EN[group], group) : group, items]);
