"use client";

import { useState, useEffect } from "react";
import ExamCard from "@/components/ExamCard";
import { useLanguage } from "@/components/LanguageProvider";
import { useUser } from "@/components/UserProvider";
import { getAllProgress, getLatestResults, getAllAttemptCounts, clearResults, clearProgress } from "@/lib/progress";
import type { QuizResult } from "@/lib/progress";
import examsEn from "@/data/exams.json";
import examsEs from "@/data/exams-es.json";

export default function Home() {
  const { locale, t } = useLanguage();
  const { userName } = useUser();
  const [shuffle, setShuffle] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("shuffle") === "true";
    return false;
  });
  const [quickMode, setQuickMode] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("quickMode") === "true";
    return false;
  });
  const [progressMap, setProgressMap] = useState<Record<string, { current: number; total: number }>>({});
  const [resultsMap, setResultsMap] = useState<Record<string, QuizResult>>({});
  const [attemptCounts, setAttemptCounts] = useState<Record<string, number>>({});

  const exams = locale === "es" && examsEs.length > 0 ? examsEs : examsEn;
  const totalQuestions = exams.reduce((sum, e) => sum + e.questionCount, 0);

  useEffect(() => {
    if (!userName) return;
    getAllProgress(userName).then(setProgressMap);
    getLatestResults(userName).then(setResultsMap);
    getAllAttemptCounts(userName).then(setAttemptCounts);
  }, [userName]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">{t.practiceExams}</h1>
        <p className="text-text-muted">
          {t.examsCount(exams.length, totalQuestions)}
        </p>
      </div>

      {/* Toggle options */}
      <div className="space-y-2 mb-6">
        <div className="flex items-center justify-between bg-card border border-border rounded-xl p-3 sm:p-4">
          <div>
            <p className="font-semibold text-sm sm:text-base">{t.shuffleQuestions}</p>
            <p className="text-xs sm:text-sm text-text-muted">{t.shuffleDesc}</p>
          </div>
          <button
            onClick={() => { const v = !shuffle; setShuffle(v); localStorage.setItem("shuffle", String(v)); }}
            className={`relative w-12 h-7 sm:w-14 sm:h-8 rounded-full transition-colors shrink-0 ml-3 ${
              shuffle ? "bg-primary" : "bg-muted-bg"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 sm:top-1 sm:left-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                shuffle ? "translate-x-5 sm:translate-x-6" : ""
              }`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between bg-card border border-border rounded-xl p-3 sm:p-4">
          <div>
            <p className="font-semibold text-sm sm:text-base">{t.quickMode}</p>
            <p className="text-xs sm:text-sm text-text-muted">{t.quickModeDesc}</p>
          </div>
          <button
            onClick={() => { const v = !quickMode; setQuickMode(v); localStorage.setItem("quickMode", String(v)); }}
            className={`relative w-12 h-7 sm:w-14 sm:h-8 rounded-full transition-colors shrink-0 ml-3 ${
              quickMode ? "bg-primary" : "bg-muted-bg"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 sm:top-1 sm:left-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                quickMode ? "translate-x-5 sm:translate-x-6" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Exam grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {exams.map((exam) => (
          <ExamCard
            key={exam.id}
            id={exam.id}
            title={exam.title}
            questionCount={exam.questionCount}
            shuffle={shuffle}
            quickMode={quickMode}
            progress={progressMap[exam.id]}
            lastResult={resultsMap[exam.id]}
            attemptCount={attemptCounts[exam.id]}
            onReset={async () => {
              if (!userName) return;
              await Promise.all([
                clearResults(userName, exam.id),
                clearProgress(userName, exam.id),
              ]);
              const [newResults, newProgress, newCounts] = await Promise.all([
                getLatestResults(userName),
                getAllProgress(userName),
                getAllAttemptCounts(userName),
              ]);
              setResultsMap(newResults);
              setProgressMap(newProgress);
              setAttemptCounts(newCounts);
            }}
          />
        ))}
      </div>
    </div>
  );
}
