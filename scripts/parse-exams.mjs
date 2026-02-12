import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const examDir = join(__dirname, "..", "..");
const outFile = join(__dirname, "..", "src", "data", "exams.json");
const outFileEs = join(__dirname, "..", "src", "data", "exams-es.json");

function parseExamFile(filePath, filename) {
  const content = readFileSync(filePath, "utf-8");
  const lines = content.split("\n");

  const titleLine = lines[0] || "";
  const title = titleLine.replace(/^#\s*/, "").trim();

  const idMatch = filename.match(/exam-(\d+)/);
  const id = idMatch ? idMatch[1] : "00";

  const questions = [];
  let i = 0;

  while (i < lines.length) {
    // Find question header: ## Q1. ...
    const qHeaderMatch = lines[i]?.match(/^##\s*Q(\d+)\.\s*(.*)/);
    if (!qHeaderMatch) {
      i++;
      continue;
    }

    let questionText = qHeaderMatch[2].trim();
    i++;

    // Collect multi-line question text, skip blanks
    while (i < lines.length) {
      const line = lines[i] || "";
      if (line.match(/^[A-D]\.\s/) || line.match(/^---/)) break;
      if (line.trim()) questionText += " " + line.trim();
      i++;
    }

    // Collect answers A-D, skip blanks between them
    const answers = [];
    while (i < lines.length) {
      const line = lines[i] || "";
      if (line.match(/^Correct Answer/) || line.match(/^Respuesta Correcta/) || line.match(/^---/) || line.match(/^##/)) break;
      const ansMatch = line.match(/^([A-D])\.\s*(.*)/);
      if (ansMatch) {
        const letter = ansMatch[1];
        let text = ansMatch[2].trim();
        const isCorrect = text.includes("\u2713");
        text = text.replace(/\s*\u2713\s*/, "").trim();
        answers.push({ letter, text, isCorrect });
      }
      i++;
    }

    // Skip blanks
    while (i < lines.length && (!lines[i] || !lines[i].trim())) i++;

    // Parse "Correct Answer:" or "Respuesta Correcta:" line
    let correctAnswer = "";
    if (lines[i]?.startsWith("Correct Answer:") || lines[i]?.startsWith("Respuesta Correcta:")) {
      correctAnswer = lines[i].replace(/^(Correct Answer|Respuesta Correcta):/, "").trim();
      i++;
    }

    // Parse "Explanation:" or "Explicacion:" (may span multiple lines)
    let explanation = "";
    const isExplanation = lines[i]?.startsWith("Explanation:") || lines[i]?.startsWith("Explicacion:");
    if (isExplanation) {
      explanation = lines[i].replace(/^(Explanation|Explicacion):/, "").trim();
      i++;
      while (i < lines.length && lines[i] && !lines[i].match(/^---/) && !lines[i].match(/^##/) && !lines[i].startsWith("Study Tip:") && !lines[i].startsWith("Consejo de Estudio:")) {
        explanation += " " + lines[i].trim();
        i++;
      }
    }

    // Parse "Study Tip:" or "Consejo de Estudio:" (may span multiple lines)
    while (i < lines.length && (!lines[i] || !lines[i].trim())) i++;
    let studyTip = "";
    const isTip = lines[i]?.startsWith("Study Tip:") || lines[i]?.startsWith("Consejo de Estudio:");
    if (isTip) {
      studyTip = lines[i].replace(/^(Study Tip|Consejo de Estudio):/, "").trim();
      i++;
      while (i < lines.length && lines[i] && !lines[i].match(/^---/) && !lines[i].match(/^##/)) {
        studyTip += " " + lines[i].trim();
        i++;
      }
    }

    if (answers.length > 0) {
      const q = {
        id: parseInt(qHeaderMatch[1]),
        question: questionText,
        answers,
        correctAnswer,
        explanation: explanation.trim(),
      };
      if (studyTip.trim()) q.studyTip = studyTip.trim();
      questions.push(q);
    }
  }

  return { id, title, questionCount: questions.length, questions };
}

// English files
const files = readdirSync(examDir)
  .filter((f) => f.match(/^exam-\d+-.*\.md$/) && !f.includes("-es.md"))
  .sort();

console.log(`Found ${files.length} English exam files`);

const exams = [];
for (const file of files) {
  const exam = parseExamFile(join(examDir, file), file);
  console.log(`  ${file}: ${exam.questionCount} questions`);
  exams.push(exam);
}

writeFileSync(outFile, JSON.stringify(exams, null, 2));
console.log(`\nWritten to ${outFile}`);
console.log(`Total questions: ${exams.reduce((sum, e) => sum + e.questionCount, 0)}`);

// Spanish files
const esFiles = readdirSync(examDir)
  .filter((f) => f.match(/^exam-\d+-.*-es\.md$/))
  .sort();

if (esFiles.length > 0) {
  console.log(`\nFound ${esFiles.length} Spanish exam files`);

  const examsEs = [];
  for (const file of esFiles) {
    const exam = parseExamFile(join(examDir, file), file);
    console.log(`  ${file}: ${exam.questionCount} questions`);
    examsEs.push(exam);
  }

  writeFileSync(outFileEs, JSON.stringify(examsEs, null, 2));
  console.log(`\nWritten to ${outFileEs}`);
  console.log(`Total Spanish questions: ${examsEs.reduce((sum, e) => sum + e.questionCount, 0)}`);
} else {
  console.log("\nNo Spanish exam files found yet.");
}
