"use client";

import { useParams, useSearchParams } from "next/navigation";
import ScoreSummary from "@/components/ScoreSummary";
import { useLanguage } from "@/components/LanguageProvider";
import examsEn from "@/data/exams.json";
import examsEs from "@/data/exams-es.json";
import type { Question } from "@/lib/types";

export default function ResultsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { locale, t } = useLanguage();
  const examId = params.id as string;

  const exams = locale === "es" && examsEs.length > 0 ? examsEs : examsEn;
  const exam = exams.find((e) => e.id === examId);

  const answersParam = searchParams.get("a");
  const qIdsParam = searchParams.get("q");

  let answers: Record<number, string> = {};
  let orderedQuestions: Question[] = [];

  try {
    if (answersParam) {
      answers = JSON.parse(decodeURIComponent(answersParam));
    }
    if (qIdsParam && exam) {
      const qIds: number[] = JSON.parse(decodeURIComponent(qIdsParam));
      const questionsMap = new Map(
        (exam.questions as Question[]).map((q) => [q.id, q])
      );
      orderedQuestions = qIds
        .map((id) => questionsMap.get(id))
        .filter((q): q is Question => q !== undefined);
    }
  } catch {
    if (exam) orderedQuestions = exam.questions as Question[];
  }

  if (!exam) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-2">{t.examNotFound}</h1>
        <a href="/" className="text-primary font-semibold">{t.backToExams}</a>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">
        {exam.title.replace(/^(Pearson Vue - |Exam \d+: )/, "")}
      </h1>
      <ScoreSummary
        examId={examId}
        examTitle={exam.title}
        questions={orderedQuestions}
        answers={answers}
      />
    </div>
  );
}
