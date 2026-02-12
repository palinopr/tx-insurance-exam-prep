import { supabase } from "./supabase";

export interface ProgressData {
  currentIndex: number;
  answers: Record<number, string>;
  questionOrder?: number[];
}

export async function loadProgress(userName: string, examId: string): Promise<ProgressData | null> {
  const { data } = await supabase
    .from("quiz_progress")
    .select("current_index, answers, question_order")
    .eq("user_name", userName)
    .eq("exam_id", examId)
    .single();

  if (!data) return null;
  return {
    currentIndex: data.current_index,
    answers: data.answers as Record<number, string>,
    questionOrder: data.question_order as number[] | undefined,
  };
}

export async function saveProgress(userName: string, examId: string, progress: ProgressData) {
  await supabase
    .from("quiz_progress")
    .upsert({
      user_name: userName,
      exam_id: examId,
      current_index: progress.currentIndex,
      answers: progress.answers,
      question_order: progress.questionOrder,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_name,exam_id" });
}

export async function clearProgress(userName: string, examId: string) {
  await supabase
    .from("quiz_progress")
    .delete()
    .eq("user_name", userName)
    .eq("exam_id", examId);
}

export async function getAllProgress(userName: string): Promise<Record<string, { current: number; total: number }>> {
  const { data } = await supabase
    .from("quiz_progress")
    .select("exam_id, current_index, answers, question_order")
    .eq("user_name", userName);

  if (!data) return {};
  const result: Record<string, { current: number; total: number }> = {};
  for (const row of data) {
    const answered = Object.keys(row.answers || {}).length;
    const total = (row.question_order as number[] | null)?.length || 0;
    if (answered > 0 && total > 0 && answered < total) {
      result[row.exam_id] = { current: answered, total };
    }
  }
  return result;
}

// --- Quiz Results ---

export interface WrongAnswer {
  qId: number;
  picked: string;
  correct: string;
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
}

export interface AttemptResult {
  id: number;
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
  wrongAnswers: WrongAnswer[] | null;
}

export async function saveResult(
  userName: string,
  examId: string,
  score: number,
  total: number,
  wrongAnswers?: WrongAnswer[]
) {
  const percentage = Math.round((score / total) * 100);
  await supabase
    .from("quiz_results")
    .insert({
      user_name: userName,
      exam_id: examId,
      score,
      total,
      percentage,
      wrong_answers: wrongAnswers ?? null,
    });
}

export async function getLatestResults(userName: string): Promise<Record<string, QuizResult>> {
  const { data } = await supabase
    .from("quiz_results")
    .select("exam_id, score, total, percentage, completed_at")
    .eq("user_name", userName)
    .order("completed_at", { ascending: false });

  if (!data) return {};
  const result: Record<string, QuizResult> = {};
  for (const row of data) {
    // Only keep the most recent result per exam
    if (!result[row.exam_id]) {
      result[row.exam_id] = {
        score: row.score,
        total: row.total,
        percentage: row.percentage,
        completedAt: row.completed_at,
      };
    }
  }
  return result;
}

export async function getExamHistory(userName: string, examId: string): Promise<AttemptResult[]> {
  const { data } = await supabase
    .from("quiz_results")
    .select("id, score, total, percentage, completed_at, wrong_answers")
    .eq("user_name", userName)
    .eq("exam_id", examId)
    .order("completed_at", { ascending: false });

  if (!data) return [];
  return data.map((row) => ({
    id: row.id,
    score: row.score,
    total: row.total,
    percentage: row.percentage,
    completedAt: row.completed_at,
    wrongAnswers: row.wrong_answers as WrongAnswer[] | null,
  }));
}

export async function getAllAttemptCounts(userName: string): Promise<Record<string, number>> {
  const { data } = await supabase
    .from("quiz_results")
    .select("exam_id")
    .eq("user_name", userName);

  if (!data) return {};
  const counts: Record<string, number> = {};
  for (const row of data) {
    counts[row.exam_id] = (counts[row.exam_id] || 0) + 1;
  }
  return counts;
}

export async function clearResults(userName: string, examId: string) {
  await supabase
    .from("quiz_results")
    .delete()
    .eq("user_name", userName)
    .eq("exam_id", examId);
}
