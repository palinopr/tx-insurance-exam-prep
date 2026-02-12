"use client";

import { useLanguage } from "./LanguageProvider";

export default function HeaderTitle() {
  const { t } = useLanguage();
  return <a href="/" className="text-xl font-bold">{t.siteTitle}</a>;
}
