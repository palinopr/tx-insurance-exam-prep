import OpenAI from "openai";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { execSync } from "child_process";

const EXAM_ID = "99";
const VOICE = "nova";
const MODEL = "tts-1-hd";
const MAX_CHARS = 4000; // stay under OpenAI's 4096 limit
const OUTPUT_DIR = join(import.meta.dirname, "..", "public", "audio", EXAM_ID);

mkdirSync(OUTPUT_DIR, { recursive: true });

// Load exam data
const exams = JSON.parse(
  readFileSync(join(import.meta.dirname, "..", "src", "data", "exams.json"), "utf-8")
);
const exam = exams.find((e) => e.id === EXAM_ID);
if (!exam) { console.error("Exam not found"); process.exit(1); }

// Load API key
const envContent = readFileSync(join(import.meta.dirname, "..", ".env.local"), "utf-8");
const keyMatch = envContent.match(/OPENAI_API_KEY="?([^"\n]+)"?/);
if (!keyMatch) { console.error("No API key"); process.exit(1); }

const openai = new OpenAI({ apiKey: keyMatch[1] });
const questions = exam.questions;

// Build one script line per question: question + correct answer + explanation
function questionScript(q, i) {
  const correct = q.answers.find((a) => a.letter === q.correctAnswer);
  return [
    `Question ${i + 1}.`,
    q.question,
    `The answer is: ${correct ? correct.text : q.correctAnswer}.`,
    q.explanation,
    "" // blank line = natural pause
  ].join("\n");
}

// Build full script and split into chunks under MAX_CHARS
const allScripts = questions.map((q, i) => questionScript(q, i));
const chunks = [];
let current = "";

for (const script of allScripts) {
  if (current.length + script.length > MAX_CHARS && current.length > 0) {
    chunks.push(current.trim());
    current = "";
  }
  current += script + "\n";
}
if (current.trim()) chunks.push(current.trim());

console.log(`320 questions → ${chunks.length} audio chunks (~${Math.ceil(320/chunks.length)} questions each)`);

// Generate each chunk
async function generateChunk(index) {
  const filename = `chunk-${String(index).padStart(3, "0")}.mp3`;
  const filepath = join(OUTPUT_DIR, filename);

  if (existsSync(filepath) && readFileSync(filepath).length > 1000) {
    console.log(`  [${index + 1}/${chunks.length}] SKIP`);
    return;
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const mp3 = await openai.audio.speech.create({
        model: MODEL,
        voice: VOICE,
        input: chunks[index],
        response_format: "mp3",
      });
      const buffer = Buffer.from(await mp3.arrayBuffer());
      writeFileSync(filepath, buffer);
      console.log(`  [${index + 1}/${chunks.length}] OK (${(buffer.length / 1024).toFixed(0)}KB)`);
      return;
    } catch (err) {
      console.error(`  [${index + 1}/${chunks.length}] FAIL #${attempt}: ${err.message}`);
      if (attempt < 3) await new Promise(r => setTimeout(r, 5000 * attempt));
    }
  }
}

async function main() {
  console.log(`\nGenerating audio... Voice: ${VOICE} | Model: ${MODEL}\n`);
  const start = Date.now();

  // 5 at a time for speed
  for (let i = 0; i < chunks.length; i += 5) {
    const batch = [];
    for (let j = i; j < Math.min(i + 5, chunks.length); j++) {
      batch.push(generateChunk(j));
    }
    await Promise.all(batch);
  }

  console.log(`\nAll chunks done in ${((Date.now() - start) / 1000 / 60).toFixed(1)} min`);

  // Concat with ffmpeg
  console.log("Concatenating into full.mp3...");
  const listPath = join(OUTPUT_DIR, "list.txt");
  const lines = [];
  for (let i = 0; i < chunks.length; i++) {
    lines.push(`file 'chunk-${String(i).padStart(3, "0")}.mp3'`);
  }
  writeFileSync(listPath, lines.join("\n"));

  const outPath = join(OUTPUT_DIR, "full.mp3");
  execSync(`ffmpeg -y -f concat -safe 0 -i list.txt -c copy full.mp3`, {
    cwd: OUTPUT_DIR, stdio: "inherit"
  });
  execSync(`rm list.txt`, { cwd: OUTPUT_DIR });

  // Clean up chunk files
  for (let i = 0; i < chunks.length; i++) {
    const f = join(OUTPUT_DIR, `chunk-${String(i).padStart(3, "0")}.mp3`);
    if (existsSync(f)) execSync(`rm "${f}"`);
  }

  const sizeMB = (readFileSync(outPath).length / 1024 / 1024).toFixed(1);
  console.log(`\nDone! full.mp3 = ${sizeMB} MB`);
}

main();
