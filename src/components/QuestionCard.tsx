"use client";

import { Question } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";
import AnswerButton from "./AnswerButton";
import ExplanationCard from "./ExplanationCard";

interface QuestionCardProps {
  question: Question;
  selectedAnswer: string | null;
  answered: boolean;
  quickMode?: boolean;
  onSelectAnswer: (letter: string) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export default function QuestionCard({
  question,
  selectedAnswer,
  answered,
  quickMode,
  onSelectAnswer,
  onNext,
  onPrevious,
  isFirst,
  isLast,
}: QuestionCardProps) {
  const { t } = useLanguage();
  const isCorrect = answered && selectedAnswer
    ? question.answers.find((a) => a.letter === selectedAnswer)?.isCorrect
    : false;

  return (
    <div className="py-2 sm:py-4">
      <h2 className="text-base sm:text-lg font-semibold leading-snug sm:leading-relaxed mb-3 sm:mb-6">
        {question.question}
      </h2>

      <div className="space-y-2 sm:space-y-3">
        {question.answers.map((answer) => (
          <AnswerButton
            key={answer.letter}
            letter={answer.letter}
            text={answer.text}
            isCorrect={answer.isCorrect}
            selected={selectedAnswer === answer.letter}
            answered={answered}
            onClick={() => onSelectAnswer(answer.letter)}
          />
        ))}
      </div>

      {answered && isCorrect && !quickMode && (
        <div className="mt-3 flex gap-2">
          {!isFirst && (
            <button
              onClick={onPrevious}
              className="bg-card border-2 border-border hover:border-primary text-text font-semibold py-2.5 sm:py-3 px-4 rounded-xl text-sm sm:text-base transition-colors active:scale-[0.98]"
            >
              &larr;
            </button>
          )}
          <button
            onClick={onNext}
            className="flex-1 bg-correct hover:bg-correct/90 text-white font-semibold py-2.5 sm:py-3 px-6 rounded-xl text-sm sm:text-base transition-colors active:scale-[0.98]"
          >
            {isLast ? t.seeResults : t.nextQuestion} &rarr;
          </button>
        </div>
      )}

      {answered && selectedAnswer && !quickMode && (
        <ExplanationCard
          correctAnswer={question.correctAnswer}
          explanation={question.explanation}
          selectedAnswer={selectedAnswer}
          answers={question.answers}
          studyTip={question.studyTip}
        />
      )}

      <div className="mt-4 sm:mt-6 flex gap-2">
        {!isFirst && (
          <button
            onClick={onPrevious}
            className="bg-card border-2 border-border hover:border-primary text-text font-semibold py-3 sm:py-4 px-4 sm:px-6 rounded-xl text-base sm:text-lg transition-colors active:scale-[0.98]"
          >
            &larr;
          </button>
        )}
        {answered && (
          <button
            onClick={onNext}
            className="flex-1 bg-primary hover:bg-primary-dark text-white font-semibold py-3 sm:py-4 px-6 rounded-xl text-base sm:text-lg transition-colors active:scale-[0.98]"
          >
            {isLast ? t.seeResults : t.nextQuestion}
          </button>
        )}
      </div>
    </div>
  );
}
