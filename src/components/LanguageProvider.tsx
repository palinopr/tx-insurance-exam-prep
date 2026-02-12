"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Locale, Translations, getTranslations } from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  t: Translations;
  toggle: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  t: getTranslations("en"),
  toggle: () => {},
});

export function useLanguage() {
  return useContext(LanguageContext);
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang") as Locale | null;
      if (saved === "en" || saved === "es") setLocale(saved);
    } catch {}
  }, []);

  function toggle() {
    const next = locale === "en" ? "es" : "en";
    setLocale(next);
    localStorage.setItem("lang", next);
  }

  return (
    <LanguageContext.Provider value={{ locale, t: getTranslations(locale), toggle }}>
      {children}
    </LanguageContext.Provider>
  );
}
