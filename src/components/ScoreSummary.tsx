"use client";

import Link from "next/link";
import { Question } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

interface ScoreSummaryProps {
  examId: string;
  examTitle: string;
  questions: Question[];
  answers: Record<number, string>;
}

export default function ScoreSummary({ examId, examTitle, questions, answers }: ScoreSummaryProps) {
  const { t } = useLanguage();
  const total = questions.length;
  const correct = questions.filter((q, i) => {
    const selected = answers[i];
    return q.answers.find((a) => a.letter === selected)?.isCorrect;
  }).length;
  const percentage = Math.round((correct / total) * 100);
  const passed = percentage >= 70;

  const missed = questions
    .map((q, i) => ({ question: q, index: i, selected: answers[i] }))
    .filter(({ question, selected }) => !question.answers.find((a) => a.letter === selected)?.isCorrect);

  return (
    <div>
      {/* Score Circle */}
      <div className="text-center py-8">
        <div
          className={`inline-flex items-center justify-center w-36 h-36 rounded-full border-8 ${
            passed ? "border-correct" : "border-wrong"
          }`}
        >
          <div>
            <div className="text-4xl font-bold">{percentage}%</div>
            <div className="text-sm text-text-muted">
              {correct}/{total}
            </div>
          </div>
        </div>
        <div
          className={`mt-4 text-2xl font-bold ${
            passed ? "text-correct" : "text-wrong"
          }`}
        >
          {passed ? t.passed : t.needsReview}
        </div>
        <p className="text-text-muted mt-1">{t.passingScore}</p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mb-8">
        <Link
          href={`/exam/${examId}`}
          className="flex-1 bg-primary hover:bg-primary-dark text-white font-semibold py-4 px-4 rounded-xl text-center transition-colors"
        >
          {t.retryExam}
        </Link>
        <Link
          href="/"
          className="flex-1 bg-card border-2 border-border hover:border-primary text-text font-semibold py-4 px-4 rounded-xl text-center transition-colors"
        >
          {t.allExams}
        </Link>
      </div>

      {/* Missed Questions */}
      {missed.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">
            {t.missedQuestions(missed.length)}
          </h2>
          <div className="space-y-4">
            {missed.map(({ question, selected }) => {
              const selectedAnswer = question.answers.find((a) => a.letter === selected);
              const correctAnswer = question.answers.find((a) => a.isCorrect);

              return (
                <div
                  key={question.id}
                  className="bg-card border border-border rounded-xl p-5"
                >
                  <p className="font-semibold mb-3 leading-relaxed">
                    Q{question.id}. {question.question}
                  </p>
                  <div className="space-y-1 text-sm">
                    <p className="text-wrong">
                      {t.yourAnswer} {selected}. {selectedAnswer?.text}
                    </p>
                    <p className="text-correct font-semibold">
                      {t.correctAnswer} {correctAnswer?.letter}. {correctAnswer?.text}
                    </p>
                  </div>
                  {question.explanation && (
                    <p className="mt-3 text-sm text-text-muted leading-relaxed">
                      {question.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
