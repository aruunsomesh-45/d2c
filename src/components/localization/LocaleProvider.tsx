"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Locale, defaultLocale, locales, LOCALE_COOKIE_NAME } from "@/i18n/config";
import { getDictionary, Dictionary } from "@/i18n/get-dictionary";

interface LocaleContextType {
  locale: Locale;
  dictionary: Dictionary;
  setLocale: (newLocale: Locale) => void;
  getLocalizedPath: (targetLocale: Locale, pathnameOverride?: string) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function LocaleProvider({
  children,
  initialLocale = defaultLocale,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Deduce locale from URL first, fallback to initial/cookie
  const detectLocaleFromPath = (path: string | null): Locale => {
    if (!path) return initialLocale;
    const segments = path.split("/").filter(Boolean);
    if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
      return segments[0] as Locale;
    }
    return initialLocale;
  };

  const [locale, setLocaleState] = useState<Locale>(() => detectLocaleFromPath(pathname));

  // Sync state with URL if route changes
  useEffect(() => {
    const detected = detectLocaleFromPath(pathname);
    if (detected !== locale) {
      setLocaleState(detected);
    }
  }, [pathname]);

  // Compute localized target path without dumping users back to homepage
  const getLocalizedPath = useCallback(
    (targetLocale: Locale, pathnameOverride?: string) => {
      const currentPath = pathnameOverride || pathname || "/";
      const segments = currentPath.split("/").filter(Boolean);

      // Check if current path has a locale prefix (e.g. /en/... or /hi/...)
      if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
        segments.shift(); // remove existing locale prefix
      }

      const restOfPath = segments.join("/");

      if (targetLocale === defaultLocale) {
        // English is at root: /...
        return restOfPath ? `/${restOfPath}` : "/";
      } else {
        // Hindi is at /hi/...
        return restOfPath ? `/${targetLocale}/${restOfPath}` : `/${targetLocale}`;
      }
    },
    [pathname]
  );

  const setLocale = useCallback(
    (newLocale: Locale) => {
      if (newLocale === locale) return;

      // Set cookie for persistence (1 year)
      if (typeof document !== "undefined") {
        document.cookie = `${LOCALE_COOKIE_NAME}=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
      }

      setLocaleState(newLocale);

      // Navigate to equivalent localized page
      const nextPath = getLocalizedPath(newLocale);
      router.push(nextPath);
    },
    [locale, getLocalizedPath, router]
  );

  const dictionary = getDictionary(locale);

  return (
    <LocaleContext.Provider value={{ locale, dictionary, setLocale, getLocalizedPath }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
