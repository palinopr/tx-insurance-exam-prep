export interface Answer {
  letter: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: number;
  question: string;
  answers: Answer[];
  correctAnswer: string;
  explanation: string;
  studyTip?: string;
}

export interface Exam {
  id: string;
  title: string;
  questionCount: number;
  questions: Question[];
}

export interface QuizState {
  currentIndex: number;
  selectedAnswer: string | null;
  answered: boolean;
  answers: Record<number, string>;
}
