"use client";

import { useState } from "react";
import { useUser } from "./UserProvider";
import { useLanguage } from "./LanguageProvider";

export default function NameEntry() {
  const { setUserName } = useUser();
  const { locale } = useLanguage();
  const [name, setName] = useState("");

  const labels = locale === "es"
    ? { title: "Quien eres?", placeholder: "Tu nombre", button: "Empezar", subtitle: "Tu progreso se guardara en todos tus dispositivos." }
    : { title: "Who are you?", placeholder: "Your name", button: "Start", subtitle: "Your progress will sync across all your devices." };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim()) setUserName(name);
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <form onSubmit={handleSubmit} className="w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold mb-2">{labels.title}</h1>
        <p className="text-text-muted mb-6 text-sm">{labels.subtitle}</p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={labels.placeholder}
          autoFocus
          className="w-full p-4 rounded-xl border-2 border-border bg-card text-text text-lg text-center focus:outline-none focus:border-primary mb-4"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-4 px-6 rounded-xl text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {labels.button}
        </button>
      </form>
    </div>
  );
}
