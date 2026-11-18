export type Locale = "en" | "hi";

export const defaultLocale: Locale = "en";
export const locales: Locale[] = ["en", "hi"];

export const localeNames: Record<Locale, { label: string; nativeName: string; flag: string }> = {
  en: {
    label: "English",
    nativeName: "EN",
    flag: "🇬🇧",
  },
  hi: {
    label: "हिन्दी",
    nativeName: "HI",
    flag: "🇮🇳",
  },
};

export const LOCALE_COOKIE_NAME = "juztmirrors_locale";
