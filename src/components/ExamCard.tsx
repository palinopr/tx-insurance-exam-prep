"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";

interface ExamCardProps {
  id: string;
  title: string;
  questionCount: number;
  shuffle: boolean;
  quickMode: boolean;
  progress?: { current: number; total: number } | null;
  lastResult?: { score: number; total: number; percentage: number; completedAt: string } | null;
  attemptCount?: number;
  onReset?: () => void;
}

export default function ExamCard({ id, title, questionCount, shuffle, quickMode, progress, lastResult, attemptCount, onReset }: ExamCardProps) {
  const { t } = useLanguage();
  const isEmpty = questionCount === 0;

  const isFinalBoss = id === "99";
  const params = new URLSearchParams();
  if (shuffle) params.set("shuffle", "true");
  if (quickMode) params.set("quick", "true");
  const qs = params.toString();
  const href = isEmpty ? "#" : `/exam/${id}${qs ? `?${qs}` : ""}`;

  const hardcoreParams = new URLSearchParams(params);
  hardcoreParams.set("hardcore", "true");
  hardcoreParams.set("shuffle", "true");
  const hardcoreHref = `/exam/${id}?${hardcoreParams.toString()}`;

  return (
    <div className={`bg-card rounded-xl border border-border p-5 transition-shadow ${
      isEmpty
        ? "opacity-50 cursor-not-allowed"
        : "hover:shadow-lg active:shadow-md"
    }`}>
      <Link
        href={href}
        className="block"
        onClick={(e) => isEmpty && e.preventDefault()}
      >
        <div className="flex items-start justify-between mb-2">
          <span className="inline-block bg-primary text-white text-sm font-bold px-3 py-1 rounded-full">
            {t.exam} {id}
          </span>
          <span className="text-sm text-text-muted">
            {questionCount} {questionCount === 1 ? t.question : t.questions}
          </span>
        </div>
        <h2 className="text-base font-semibold mt-3 leading-snug">
          {title.replace(/^(Pearson Vue - |Exam \d+: )/, "")}
        </h2>
        {isEmpty && (
          <p className="text-sm text-wrong mt-2">{t.notAvailable}</p>
        )}
        {isFinalBoss && !isEmpty && (
          <p className="text-xs text-wrong font-semibold mt-2">1 wrong = start over</p>
        )}
        {progress && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-primary font-semibold">{t.resume}</span>
              <span className="text-text-muted">{progress.current}/{progress.total} {t.answered}</span>
            </div>
            <div className="w-full bg-muted-bg rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </Link>
      {isFinalBoss && !isEmpty && (
        <div className="mt-3 flex gap-2">
          <Link
            href={href}
            className="flex-1 text-center bg-primary hover:bg-primary-dark text-white text-sm font-bold py-2.5 rounded-xl transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            Practice Mode
          </Link>
          <Link
            href={hardcoreHref}
            className="flex-1 text-center bg-wrong hover:bg-wrong/90 text-white text-sm font-bold py-2.5 rounded-xl transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            &#128128; Hardcore
          </Link>
          <Link
            href={`/exam/${id}/voice`}
            className="flex-1 text-center bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-sm font-bold py-2.5 rounded-xl transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            &#127911; {t.voiceStudy}
          </Link>
        </div>
      )}
      {lastResult && !progress && (
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
              lastResult.percentage >= 70
                ? "bg-correct-light text-correct"
                : "bg-wrong-light text-wrong"
            }`}>
              {lastResult.percentage >= 70 ? t.passed : t.needsReview}
            </span>
            <span className="text-sm font-bold text-text-muted">
              {lastResult.percentage}% ({lastResult.score}/{lastResult.total})
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href={`/exam/${id}/history`}
              className="text-xs text-primary hover:underline font-semibold py-1 px-2"
              onClick={(e) => e.stopPropagation()}
            >
              {t.viewHistory}
            </Link>
            <button
              onClick={() => onReset?.()}
              className="text-xs text-text-muted hover:text-wrong font-semibold transition-colors py-1 px-2"
            >
              {t.reset}
            </button>
          </div>
        </div>
      )}
      {attemptCount && attemptCount > 0 && !lastResult && !progress && (
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-text-muted">{t.attempts(attemptCount)}</span>
          <Link
            href={`/exam/${id}/history`}
            className="text-xs text-primary hover:underline font-semibold"
          >
            {t.viewHistory}
          </Link>
        </div>
      )}
    </div>
  );
}
