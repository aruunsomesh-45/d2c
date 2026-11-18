import { Locale, defaultLocale } from "./config";
import en from "./dictionaries/en.json";
import hi from "./dictionaries/hi.json";

export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = {
  en,
  hi,
};

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale] || dictionaries[defaultLocale];
}
