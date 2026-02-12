"use client";

import type { Answer } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

interface ExplanationCardProps {
  correctAnswer: string;
  explanation: string;
  selectedAnswer: string;
  answers: Answer[];
  studyTip?: string;
}

export default function ExplanationCard({
  correctAnswer,
  explanation,
  selectedAnswer,
  answers,
  studyTip,
}: ExplanationCardProps) {
  const { t } = useLanguage();
  const pickedAnswer = answers.find((a) => a.letter === selectedAnswer);
  const correctAnswerObj = answers.find((a) => a.isCorrect);
  const isCorrect = pickedAnswer?.isCorrect;

  return (
    <div
      className={`mt-4 p-5 rounded-xl animate-[fadeIn_0.3s_ease-in] ${
        isCorrect
          ? "bg-correct-light border border-correct"
          : "bg-wrong-light border border-wrong"
      }`}
    >
      {isCorrect ? (
        <p className="font-bold text-correct text-sm uppercase tracking-wide mb-2">
          {t.correct}
        </p>
      ) : (
        <>
          <p className="font-bold text-wrong text-sm uppercase tracking-wide mb-2">
            {t.incorrect}
          </p>
          <div className="mb-3 p-3 bg-inner-card rounded-lg">
            <p className="text-sm text-text-muted mb-1">{t.youPicked}</p>
            <p className="font-medium line-through decoration-wrong">
              {selectedAnswer}. {pickedAnswer?.text}
            </p>
          </div>
          <div className="mb-3 p-3 bg-inner-card rounded-lg border-l-4 border-correct">
            <p className="text-sm text-text-muted mb-1">{t.correctAnswer}</p>
            <p className="font-semibold text-correct">
              {correctAnswerObj?.letter}. {correctAnswer}
            </p>
          </div>
        </>
      )}

      {explanation && (
        <div className="mt-3">
          <p className="text-xs font-bold uppercase tracking-wide text-text-muted mb-1">
            {t.why}
          </p>
          <p className="leading-relaxed">{explanation}</p>
        </div>
      )}

      {studyTip && (
        <div className="mt-3 p-3 bg-tip-bg border border-tip-border rounded-lg">
          <p className="text-xs font-bold uppercase tracking-wide text-primary mb-1">
            {t.howToRemember}
          </p>
          <p className="leading-relaxed text-sm">{studyTip}</p>
        </div>
      )}
    </div>
  );
}
