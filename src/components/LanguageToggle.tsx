"use client";

import { useLanguage } from "./LanguageProvider";

export default function LanguageToggle() {
  const { locale, toggle } = useLanguage();

  return (
    <button
      onClick={toggle}
      className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-sm font-bold"
      aria-label="Toggle language"
    >
      {locale === "en" ? "ES" : "EN"}
    </button>
  );
}
