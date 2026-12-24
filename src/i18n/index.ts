import en from './en.json';
import el from './el.json';

export type Locale = 'en' | 'el';
export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = {
  en,
  el,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.en;
}

export function getLocalePath(locale: Locale): string {
  return locale === 'el' ? '/el/' : '/';
}
