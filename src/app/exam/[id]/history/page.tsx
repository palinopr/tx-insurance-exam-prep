"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { useUser } from "@/components/UserProvider";
import { getExamHistory, type AttemptResult, type WrongAnswer } from "@/lib/progress";
import examsEn from "@/data/exams.json";
import examsEs from "@/data/exams-es.json";
import type { Question } from "@/lib/types";

export default function HistoryPage() {
  const params = useParams();
  const { locale, t } = useLanguage();
  const { userName } = useUser();
  const examId = params.id as string;

  const exams = locale === "es" && examsEs.length > 0 ? examsEs : examsEn;
  const exam = exams.find((e) => e.id === examId);
  const questionsMap = useMemo(() => {
    if (!exam) return new Map<number, Question>();
    return new Map((exam.questions as Question[]).map((q) => [q.id, q]));
  }, [exam]);

  const [attempts, setAttempts] = useState<AttemptResult[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userName) return;
    getExamHistory(userName, examId).then((data) => {
      setAttempts(data);
      setLoaded(true);
    });
  }, [userName, examId]);

  // Compute common mistakes: questions missed 2+ times across all attempts
  const commonMistakes = useMemo(() => {
    const freq: Record<number, number> = {};
    for (const attempt of attempts) {
      if (!attempt.wrongAnswers) continue;
      for (const wa of attempt.wrongAnswers) {
        freq[wa.qId] = (freq[wa.qId] || 0) + 1;
      }
    }
    return Object.entries(freq)
      .filter(([, count]) => count >= 2)
      .sort(([, a], [, b]) => b - a)
      .map(([qId, count]) => ({ qId: Number(qId), count, question: questionsMap.get(Number(qId)) }));
  }, [attempts, questionsMap]);

  if (!exam) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-2">{t.examNotFound}</h1>
        <Link href="/" className="text-primary font-semibold">{t.backToExams}</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <Link
          href="/"
          className="text-xs sm:text-sm text-text-muted hover:text-primary flex items-center gap-1"
        >
          <span>&larr;</span> {t.mainMenu}
        </Link>
      </div>

      <h1 className="text-2xl font-bold mt-4 mb-1">
        {exam.title.replace(/^(Pearson Vue - |Exam \d+: )/, "")}
      </h1>
      <p className="text-text-muted mb-6">{t.history} &middot; {t.attempts(attempts.length)}</p>

      {/* Common Mistakes Section */}
      {commonMistakes.length > 0 && (
        <div className="bg-wrong-light border border-wrong/20 rounded-xl p-4 sm:p-5 mb-6">
          <h2 className="text-lg font-bold text-wrong mb-3">{t.commonMistakes}</h2>
          <div className="space-y-3">
            {commonMistakes.map(({ qId, count, question }) => (
              <div key={qId} className="bg-white/80 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug flex-1">
                    {question?.question || `Question #${qId}`}
                  </p>
                  <span className="text-xs font-bold text-wrong bg-wrong/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {t.timesWrong(count)}
                  </span>
                </div>
                {question && (
                  <p className="text-xs text-correct mt-1 font-semibold">
                    {t.correctAnswer} {question.correctAnswer}. {question.answers.find((a) => a.letter === question.correctAnswer)?.text}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attempts List */}
      {!loaded ? (
        <p className="text-text-muted text-center py-8">Loading...</p>
      ) : attempts.length === 0 ? (
        <p className="text-text-muted text-center py-8">{t.noAttempts}</p>
      ) : (
        <div className="space-y-3">
          {attempts.map((attempt, idx) => {
            const isPassed = attempt.percentage >= 70;
            const isExpanded = expandedId === attempt.id;
            return (
              <div key={attempt.id} className="bg-card border border-border rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : attempt.id)}
                  className="w-full p-4 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-text-muted">
                      {t.attempt} {attempts.length - idx}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      isPassed
                        ? "bg-correct-light text-correct"
                        : "bg-wrong-light text-wrong"
                    }`}>
                      {isPassed ? t.passed : t.needsReview}
                    </span>
                    <span className="text-sm font-bold">
                      {attempt.percentage}%
                    </span>
                    <span className="text-xs text-text-muted">
                      ({attempt.score}/{attempt.total})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted hidden sm:inline">
                      {new Date(attempt.completedAt).toLocaleDateString(locale === "es" ? "es-US" : "en-US", {
                        month: "short", day: "numeric", year: "numeric",
                        hour: "numeric", minute: "2-digit",
                      })}
                    </span>
                    <span className={`text-text-muted transition-transform ${isExpanded ? "rotate-180" : ""}`}>
                      &#9662;
                    </span>
                  </div>
                </button>

                {/* Expanded: show wrong answers */}
                {isExpanded && (
                  <div className="border-t border-border px-4 pb-4">
                    {!attempt.wrongAnswers || attempt.wrongAnswers.length === 0 ? (
                      <p className="text-sm text-correct font-semibold pt-3">
                        {attempt.percentage === 100 ? "Perfect score!" : "No wrong answer data for this attempt."}
                      </p>
                    ) : (
                      <div className="space-y-3 pt-3">
                        <p className="text-sm font-semibold text-text-muted">
                          {t.missedQuestions(attempt.wrongAnswers.length)}
                        </p>
                        {attempt.wrongAnswers.map((wa: WrongAnswer) => {
                          const q = questionsMap.get(wa.qId);
                          return (
                            <div key={wa.qId} className="bg-wrong-light/50 rounded-lg p-3">
                              <p className="text-sm font-medium mb-2 leading-snug">
                                {q?.question || `Question #${wa.qId}`}
                              </p>
                              <div className="flex flex-col gap-1 text-xs">
                                <span className="text-wrong font-semibold">
                                  {t.yourAnswer} {wa.picked}. {q?.answers.find((a) => a.letter === wa.picked)?.text}
                                </span>
                                <span className="text-correct font-semibold">
                                  {t.correctAnswer} {wa.correct}. {q?.answers.find((a) => a.letter === wa.correct)?.text}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
