"use client";

import { useLanguage } from "./LanguageProvider";

interface ProgressBarProps {
  current: number;
  total: number;
  correctCount?: number;
  wrongCount?: number;
}

export default function ProgressBar({ current, total, correctCount = 0, wrongCount = 0 }: ProgressBarProps) {
  const { t } = useLanguage();
  const percentage = Math.round((current / total) * 100);
  const totalAnswered = correctCount + wrongCount;
  const scorePercent = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  return (
    <div className="bg-card border-b border-border py-1.5 sm:py-3 px-3 sm:px-4 -mx-3 sm:-mx-4">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs sm:text-sm font-medium text-text-muted">
          {t.questionOf(current, total)}
        </span>
        <span className="text-xs sm:text-sm font-medium text-text-muted">{percentage}%</span>
      </div>
      <div className="w-full bg-muted-bg rounded-full h-1.5 sm:h-2.5">
        <div
          className="bg-primary h-1.5 sm:h-2.5 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      {totalAnswered > 0 && (
        <div className="flex items-center justify-between mt-1.5 sm:mt-2">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-xs sm:text-sm font-semibold text-correct">
              &#10003; {correctCount} {t.scoreRight}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-wrong">
              &#10007; {wrongCount} {t.scoreWrong}
            </span>
          </div>
          <span className={`text-xs sm:text-sm font-bold ${scorePercent >= 70 ? "text-correct" : "text-wrong"}`}>
            {scorePercent}%
          </span>
        </div>
      )}
    </div>
  );
}
