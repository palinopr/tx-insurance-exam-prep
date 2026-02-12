"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import ProgressBar from "@/components/ProgressBar";
import QuestionCard from "@/components/QuestionCard";
import { useLanguage } from "@/components/LanguageProvider";
import { useUser } from "@/components/UserProvider";
import { loadProgress, saveProgress, clearProgress, saveResult, type WrongAnswer } from "@/lib/progress";
import examsEn from "@/data/exams.json";
import examsEs from "@/data/exams-es.json";
import type { Question } from "@/lib/types";

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function QuizPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { userName } = useUser();
  const examId = params.id as string;
  const shouldShuffle = searchParams.get("shuffle") === "true";
  const isQuickMode = searchParams.get("quick") === "true";
  const isHardcore = searchParams.get("hardcore") === "true";

  const [hardcoreFailed, setHardcoreFailed] = useState(false);
  const [answerShuffleKey, setAnswerShuffleKey] = useState(0);

  const exams = locale === "es" && examsEs.length > 0 ? examsEs : examsEn;
  const exam = exams.find((e) => e.id === examId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [questionOrder, setQuestionOrder] = useState<number[] | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load progress from Supabase on mount
  useEffect(() => {
    if (!userName || !exam) return;
    loadProgress(userName, examId).then((saved) => {
      if (saved) {
        setCurrentIndex(saved.currentIndex);
        setAnswers(saved.answers);
        if (saved.questionOrder) setQuestionOrder(saved.questionOrder);
      }
      setLoaded(true);
    });
  }, [userName, examId, exam]);

  const questions: Question[] = useMemo(() => {
    if (!exam) return [];
    const qs = exam.questions as Question[];
    if (questionOrder) {
      const byId = new Map(qs.map((q) => [q.id, q]));
      const restored = questionOrder.map((id) => byId.get(id)).filter(Boolean) as Question[];
      if (restored.length === qs.length) return restored;
    }
    return shouldShuffle ? shuffleArray(qs) : qs;
  }, [exam, shouldShuffle, questionOrder]);

  // In hardcore mode, shuffle the answer positions so you can't memorize A/B/C/D
  const displayQuestions: Question[] = useMemo(() => {
    if (!isHardcore) return questions;
    const letters = ["A", "B", "C", "D"];
    return questions.map((q) => {
      const shuffledAnswers = shuffleArray(q.answers).map((a, i) => ({
        ...a,
        letter: letters[i],
      }));
      const correctLetter = shuffledAnswers.find((a) => a.isCorrect)?.letter || "A";
      return { ...q, answers: shuffledAnswers, correctAnswer: correctLetter };
    });
  }, [questions, isHardcore, answerShuffleKey]);

  // Save progress to Supabase (debounced to avoid scroll interference on mobile)
  useEffect(() => {
    if (!loaded || !userName || questions.length === 0) return;
    const timer = setTimeout(() => {
      saveProgress(userName, examId, {
        currentIndex,
        answers,
        questionOrder: questions.map((q) => q.id),
      });
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentIndex, answers, loaded, userName, examId, questions]);

  const handleSelectAnswer = useCallback((letter: string) => {
    if (answered) return;
    setSelectedAnswer(letter);
    setAnswered(true);
    setAnswers((prev: Record<number, string>) => ({ ...prev, [currentIndex]: letter }));

    // Hardcore mode: if wrong, trigger fail screen
    if (isHardcore) {
      const q = displayQuestions[currentIndex];
      const isCorrect = q?.answers.find((a) => a.letter === letter)?.isCorrect;
      if (!isCorrect) {
        setTimeout(() => setHardcoreFailed(true), 1500);
      }
    }
  }, [answered, currentIndex, isHardcore, displayQuestions]);

  const handlePrevious = useCallback(() => {
    if (currentIndex <= 0) return;
    const prevIndex = currentIndex - 1;
    setCurrentIndex(prevIndex);
    const prevAnswer = answers[prevIndex] || null;
    setSelectedAnswer(prevAnswer);
    setAnswered(!!prevAnswer);
  }, [currentIndex, answers]);

  const handleNext = useCallback(() => {
    if (currentIndex >= displayQuestions.length - 1) {
      if (userName) {
        const wrongAnswers: WrongAnswer[] = [];
        const score = displayQuestions.filter((q, i) => {
          const selected = answers[i];
          const isCorrect = q.answers.find((a) => a.letter === selected)?.isCorrect;
          if (!isCorrect && selected) {
            wrongAnswers.push({ qId: q.id, picked: selected, correct: q.correctAnswer });
          }
          return isCorrect;
        }).length;
        saveResult(userName, examId, score, displayQuestions.length, wrongAnswers);
        clearProgress(userName, examId);
      }
      const encoded = encodeURIComponent(JSON.stringify(answers));
      const qIds = encodeURIComponent(JSON.stringify(displayQuestions.map((q) => q.id)));
      router.push(`/exam/${examId}/results?a=${encoded}&q=${qIds}`);
    } else {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      const nextAnswer = answers[nextIndex] || null;
      setSelectedAnswer(nextAnswer);
      setAnswered(!!nextAnswer);
    }
  }, [currentIndex, displayQuestions, answers, examId, router, userName]);

  if (!exam || questions.length === 0) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-2">{t.examNotFound}</h1>
        <p className="text-text-muted mb-6">{t.noQuestions}</p>
        <a href="/" className="text-primary font-semibold">{t.backToExams}</a>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="text-center py-12">
        <p className="text-text-muted">Loading...</p>
      </div>
    );
  }

  const currentQuestion = displayQuestions[currentIndex];

  // Calculate live score
  const { correctCount, wrongCount } = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const [idx, letter] of Object.entries(answers)) {
      const q = displayQuestions[Number(idx)];
      if (!q) continue;
      const isCorrect = q.answers.find((a) => a.letter === letter)?.isCorrect;
      if (isCorrect) correct++;
      else wrong++;
    }
    return { correctCount: correct, wrongCount: wrong };
  }, [answers, displayQuestions]);

  // Hardcore mode: fail screen
  if (hardcoreFailed) {
    const failedQ = displayQuestions[currentIndex];
    const pickedAnswer = selectedAnswer;
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-4">&#128128;</div>
        <h1 className="text-2xl font-bold text-wrong mb-2">{t.hardcoreMode}</h1>
        <p className="text-lg text-text-muted mb-4">
          {t.hardcoreFail} {currentIndex}/{questions.length} questions
        </p>
        <div className="bg-wrong-light border border-wrong/20 rounded-xl p-4 mb-6 text-left max-w-lg mx-auto">
          <p className="text-sm font-medium mb-2">{failedQ.question}</p>
          <p className="text-xs text-wrong font-semibold">
            {t.yourAnswer} {pickedAnswer}. {failedQ.answers.find((a) => a.letter === pickedAnswer)?.text}
          </p>
          <p className="text-xs text-correct font-semibold mt-1">
            {t.correctAnswer} {failedQ.correctAnswer}. {failedQ.answers.find((a) => a.letter === failedQ.correctAnswer)?.text}
          </p>
          {failedQ.explanation && (
            <p className="text-xs text-text-muted mt-2">{failedQ.explanation}</p>
          )}
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              setCurrentIndex(0);
              setSelectedAnswer(null);
              setAnswered(false);
              setAnswers({});
              setHardcoreFailed(false);
              setAnswerShuffleKey((k) => k + 1);
              if (userName) clearProgress(userName, examId);
            }}
            className="bg-wrong hover:bg-wrong/90 text-white font-bold py-3 px-8 rounded-xl text-lg transition-colors"
          >
            {t.hardcoreRestart}
          </button>
          <a
            href="/"
            className="bg-card border-2 border-border hover:border-primary text-text font-semibold py-3 px-6 rounded-xl text-lg transition-colors"
          >
            {t.mainMenu}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <a
          href="/"
          className="text-xs sm:text-sm text-text-muted hover:text-primary flex items-center gap-1"
        >
          <span>&larr;</span> {t.mainMenu}
        </a>
        {isHardcore && (
          <span className="text-xs font-bold text-wrong bg-wrong-light px-2 py-0.5 rounded-full">
            {t.hardcoreMode} &middot; {t.hardcoreStreak}: {currentIndex}
          </span>
        )}
        <span className="text-xs sm:text-sm text-text-muted hidden sm:inline">
          {exam.title.replace(/^(Pearson Vue - |Exam \d+: )/, "")}
        </span>
      </div>
      <ProgressBar current={currentIndex + 1} total={displayQuestions.length} correctCount={correctCount} wrongCount={wrongCount} />

      <div className="mt-2 sm:mt-4">
        <QuestionCard
          question={currentQuestion}
          selectedAnswer={selectedAnswer}
          answered={answered}
          quickMode={isQuickMode}
          onSelectAnswer={handleSelectAnswer}
          onNext={handleNext}
          onPrevious={handlePrevious}
          isFirst={currentIndex === 0 || isHardcore}
          isLast={currentIndex === displayQuestions.length - 1}
        />
      </div>
    </div>
  );
}
