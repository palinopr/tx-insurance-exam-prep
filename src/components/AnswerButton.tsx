"use client";

interface AnswerButtonProps {
  letter: string;
  text: string;
  isCorrect: boolean;
  selected: boolean;
  answered: boolean;
  onClick: () => void;
}

export default function AnswerButton({
  letter,
  text,
  isCorrect,
  selected,
  answered,
  onClick,
}: AnswerButtonProps) {
  let bgClass = "bg-card border-border hover:border-primary hover:bg-muted-bg";

  if (answered) {
    if (isCorrect) {
      bgClass = "bg-correct-light border-correct";
    } else if (selected) {
      bgClass = "bg-wrong-light border-wrong";
    } else {
      bgClass = "bg-card border-border opacity-60";
    }
  }

  return (
    <button
      onClick={(e) => { (e.currentTarget as HTMLElement).blur(); onClick(); }}
      disabled={answered}
      className={`w-full text-left p-3 sm:p-4 rounded-xl border-2 transition-all min-h-[44px] sm:min-h-[48px] flex items-start gap-2.5 sm:gap-3 ${bgClass} ${
        answered ? "cursor-default" : "cursor-pointer active:scale-[0.98]"
      }`}
    >
      <span
        className={`inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full text-xs sm:text-sm font-bold shrink-0 ${
          answered && isCorrect
            ? "bg-correct text-white"
            : answered && selected
            ? "bg-wrong text-white"
            : "bg-muted-bg text-text"
        }`}
      >
        {letter}
      </span>
      <span className="text-sm sm:text-base leading-snug sm:leading-relaxed pt-0.5">{text}</span>
    </button>
  );
}
