export type Locale = "en" | "es";

export interface Translations {
  siteTitle: string;
  practiceExams: string;
  examsCount: (n: number, q: number) => string;
  shuffleQuestions: string;
  shuffleDesc: string;
  exam: string;
  question: string;
  questions: string;
  notAvailable: string;
  resume: string;
  answered: string;
  mainMenu: string;
  questionOf: (c: number, t: number) => string;
  correct: string;
  incorrect: string;
  youPicked: string;
  correctAnswer: string;
  why: string;
  howToRemember: string;
  nextQuestion: string;
  seeResults: string;
  examNotFound: string;
  noQuestions: string;
  backToExams: string;
  retryExam: string;
  allExams: string;
  passed: string;
  needsReview: string;
  passingScore: string;
  missedQuestions: (n: number) => string;
  yourAnswer: string;
  lastScore: string;
  reset: string;
  completed: string;
  quickMode: string;
  quickModeDesc: string;
  history: string;
  attempts: (n: number) => string;
  commonMistakes: string;
  timesWrong: (n: number) => string;
  noAttempts: string;
  viewHistory: string;
  attempt: string;
  hardcoreMode: string;
  hardcoreFail: string;
  hardcoreRestart: string;
  hardcoreStreak: string;
  previous: string;
  voiceMode: string;
  voiceTapPlay: string;
  voiceStudy: string;
  scoreRight: string;
  scoreWrong: string;
}

const translations: Record<Locale, Translations> = {
  en: {
    siteTitle: "TX Insurance Exam Prep",
    practiceExams: "Practice Exams",
    examsCount: (n: number, q: number) => `${n} exams · ${q} questions`,
    shuffleQuestions: "Shuffle Questions",
    shuffleDesc: "Randomize question order each time",
    exam: "Exam",
    question: "question",
    questions: "questions",
    notAvailable: "Not yet available",
    resume: "Resume",
    answered: "answered",
    mainMenu: "Main Menu",
    questionOf: (c: number, t: number) => `Question ${c} of ${t}`,
    correct: "Correct!",
    incorrect: "Incorrect",
    youPicked: "You picked:",
    correctAnswer: "Correct answer:",
    why: "Why?",
    howToRemember: "How to remember",
    nextQuestion: "Next Question",
    seeResults: "See Results",
    examNotFound: "Exam Not Found",
    noQuestions: "This exam has no questions available.",
    backToExams: "Back to Exams",
    retryExam: "Retry Exam",
    allExams: "All Exams",
    passed: "PASSED",
    needsReview: "NEEDS REVIEW",
    passingScore: "70% required to pass",
    missedQuestions: (n: number) => `Missed Questions (${n})`,
    yourAnswer: "Your answer:",
    lastScore: "Last score",
    reset: "Reset",
    completed: "Completed",
    quickMode: "Quick Mode",
    quickModeDesc: "Skip explanations, review mistakes at the end",
    history: "History",
    attempts: (n: number) => `${n} attempt${n !== 1 ? "s" : ""}`,
    commonMistakes: "Common Mistakes",
    timesWrong: (n: number) => `Missed ${n} time${n !== 1 ? "s" : ""}`,
    noAttempts: "No attempts yet",
    viewHistory: "View History",
    attempt: "Attempt",
    hardcoreMode: "HARDCORE MODE",
    hardcoreFail: "WRONG! You got through",
    hardcoreRestart: "Start Over",
    hardcoreStreak: "Streak",
    previous: "Previous",
    voiceMode: "Voice Study",
    voiceTapPlay: "Tap play to start listening",
    voiceStudy: "Voice",
    scoreRight: "Right",
    scoreWrong: "Wrong",
  },
  es: {
    siteTitle: "Examen de Seguros TX",
    practiceExams: "Examenes de Practica",
    examsCount: (n: number, q: number) => `${n} examenes · ${q} preguntas`,
    shuffleQuestions: "Mezclar Preguntas",
    shuffleDesc: "Orden aleatorio cada vez",
    exam: "Examen",
    question: "pregunta",
    questions: "preguntas",
    notAvailable: "Aun no disponible",
    resume: "Continuar",
    answered: "respondidas",
    mainMenu: "Menu Principal",
    questionOf: (c: number, t: number) => `Pregunta ${c} de ${t}`,
    correct: "Correcto!",
    incorrect: "Incorrecto",
    youPicked: "Tu respuesta:",
    correctAnswer: "Respuesta correcta:",
    why: "Por que?",
    howToRemember: "Como recordar",
    nextQuestion: "Siguiente Pregunta",
    seeResults: "Ver Resultados",
    examNotFound: "Examen No Encontrado",
    noQuestions: "Este examen no tiene preguntas disponibles.",
    backToExams: "Volver a Examenes",
    retryExam: "Reintentar Examen",
    allExams: "Todos los Examenes",
    passed: "APROBADO",
    needsReview: "NECESITA REPASO",
    passingScore: "Se requiere 70% para aprobar",
    missedQuestions: (n: number) => `Preguntas Falladas (${n})`,
    yourAnswer: "Tu respuesta:",
    lastScore: "Ultimo puntaje",
    reset: "Reiniciar",
    completed: "Completado",
    quickMode: "Modo Rapido",
    quickModeDesc: "Sin explicaciones, revisa errores al final",
    history: "Historial",
    attempts: (n: number) => `${n} intento${n !== 1 ? "s" : ""}`,
    commonMistakes: "Errores Comunes",
    timesWrong: (n: number) => `Fallada ${n} vez${n !== 1 ? "es" : ""}`,
    noAttempts: "Sin intentos aun",
    viewHistory: "Ver Historial",
    attempt: "Intento",
    hardcoreMode: "MODO HARDCORE",
    hardcoreFail: "MAL! Llegaste hasta",
    hardcoreRestart: "Empezar de Nuevo",
    hardcoreStreak: "Racha",
    previous: "Anterior",
    voiceMode: "Estudio por Voz",
    voiceTapPlay: "Toca play para empezar a escuchar",
    voiceStudy: "Voz",
    scoreRight: "Bien",
    scoreWrong: "Mal",
  },
};

export function getTranslations(locale: Locale): Translations {
  return translations[locale];
}
