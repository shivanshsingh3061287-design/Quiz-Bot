/**
 * scripts/next-batch.mjs
 *
 * Reads EXAM_CATALOG from src/js/config.js (strictly excluding Class 9) and all
 * current question data files (src/data/questions.json + data/batches/*.json,
 * deduplicated by id), inspects UI/schema support, computes per-exam totals and
 * per-chapter difficulty & archetype coverage matrices, and selects 15 target
 * slots:
 *   - 5 slots (Exam-Balance Quota) from the lowest total-question exams
 *   - 10 slots (Chapter-Floor Quota) from the 10 lowest-count chapters globally
 *
 * Usage:  node scripts/next-batch.mjs
 */

import { EXAM_CATALOG } from '../src/js/config.js';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const DIFF_TIERS = ['Foundation', 'Standard', 'Advanced'];

// Verified against src/js/views.js:
// - q.question renders via escapeHtml(q.question) inside whitespace-pre-line + KaTeX auto-render.
// - No HTML/Markdown table parser, no q.svg / q.diagram / q.image field is rendered.
// - Table-Based is supported via clean aligned text / KaTeX array formatting.
// - Diagram/Visual-Based is NOT supported by the renderer, so Data/Graph-Interpretation text or Table-Based is used instead.
const UI_SUPPORTED_ARCHETYPES = [
  'Conceptual Single-Choice MCQ',
  'Multi-Step Numerical/Calculation',
  'Assertion-Reason',
  'Statement-I / Statement-II',
  'Match-the-Following',
  'Case/Data-Based',
  'Table-Based',
];

function isClass9(examId, classLevel) {
  return (
    String(examId || '').trim() === 'CBSE-9' ||
    /class\s*9/i.test(String(classLevel || ''))
  );
}

function normalizeDifficulty(d) {
  if (!d) return null;
  const low = String(d).trim().toLowerCase();
  if (low === 'foundation' || low === 'easy') return 'Foundation';
  if (low === 'standard' || low === 'medium') return 'Standard';
  if (low === 'advanced' || low === 'hard') return 'Advanced';
  return null;
}

function classifyArchetype(q) {
  const stem = String(q.question || '');
  if (q.type === 'numerical') return 'Multi-Step Numerical/Calculation';
  if (/Assertion\s*\(A\)/i.test(stem) && /Reason\s*\(R\)/i.test(stem)) {
    return 'Assertion-Reason';
  }
  if (
    (/Statement\s*(I|1)\b/i.test(stem) && /Statement\s*(II|2)\b/i.test(stem)) ||
    /Consider the following statements/i.test(stem)
  ) {
    return 'Statement-I / Statement-II';
  }
  if (/Match\s+(List|Column)/i.test(stem)) {
    return 'Match-the-Following';
  }
  if (
    /\\begin\{array\}|\|\s*[^|\n]+\s*\||following table|table below|given table/i.test(
      stem
    )
  ) {
    return 'Table-Based';
  }
  if (
    /Case|Passage|Read the following|following data|data below|graph shows|plot shows/i.test(
      stem
    )
  ) {
    return 'Case/Data-Based';
  }
  if (
    /\bcalculate\b|\bfind the value\b|\bcompute\b|\bdetermine the\b/i.test(stem) &&
    /\d/.test(stem)
  ) {
    return 'Multi-Step Numerical/Calculation';
  }
  return 'Conceptual Single-Choice MCQ';
}

function getValidArchetypes(examId, subjectName) {
  const sub = String(subjectName || '').toLowerCase();
  const isStemOrQuant =
    /physics|chemistry|math|biology|science|accountancy|economics|quant|aptitude|reasoning|computer|informatics|statistics/.test(
      sub
    );

  return UI_SUPPORTED_ARCHETYPES.filter((arch) => {
    if (arch === 'Multi-Step Numerical/Calculation' && !isStemOrQuant) {
      return false;
    }
    return true;
  });
}

// 1. Load all questions from src/data/questions.json + data/batches/*.json
const byId = new Map();

const mainPath = resolve(root, 'src/data/questions.json');
if (existsSync(mainPath)) {
  const mainQs = JSON.parse(readFileSync(mainPath, 'utf8'));
  for (const q of mainQs) {
    if (q && q.id) byId.set(q.id, q);
  }
}

const batchesDir = resolve(root, 'data/batches');
if (existsSync(batchesDir)) {
  const files = readdirSync(batchesDir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  for (const f of files) {
    const arr = JSON.parse(readFileSync(resolve(batchesDir, f), 'utf8'));
    const list = Array.isArray(arr) ? arr : [arr];
    for (const q of list) {
      if (q && q.id && !byId.has(q.id)) {
        byId.set(q.id, q);
      }
    }
  }
}

// Strictly exclude Class 9 from all counting, selection, and generation
const qs = [...byId.values()].filter((q) => !isClass9(q.exam, q.classLevel));

// 2. Build per-chapter stats, per-exam totals, and global difficulty/archetype counts
const globalDiffCounts = { Foundation: 0, Standard: 0, Advanced: 0 };
const globalArchCounts = Object.fromEntries(
  UI_SUPPORTED_ARCHETYPES.map((a) => [a, 0])
);
const examQuestionCounts = new Map();
const chapterMap = new Map();

for (const q of qs) {
  const normDiff = normalizeDifficulty(q.difficulty);
  if (normDiff) globalDiffCounts[normDiff]++;

  const arch = classifyArchetype(q);
  globalArchCounts[arch] = (globalArchCounts[arch] || 0) + 1;

  examQuestionCounts.set(q.exam, (examQuestionCounts.get(q.exam) || 0) + 1);

  const key = `${q.exam}|${q.subject}|${q.chapter}`;
  if (!chapterMap.has(key)) {
    chapterMap.set(key, {
      total: 0,
      diff: { Foundation: 0, Standard: 0, Advanced: 0 },
      arch: Object.fromEntries(UI_SUPPORTED_ARCHETYPES.map((a) => [a, 0])),
    });
  }
  const entry = chapterMap.get(key);
  entry.total++;
  if (normDiff) entry.diff[normDiff]++;
  entry.arch[arch] = (entry.arch[arch] || 0) + 1;
}

// 3. Enumerate all non-Class-9 chapters from EXAM_CATALOG
const all = [];
const examMeta = new Map();
const exams = [
  ...(EXAM_CATALOG.boards || []),
  ...(EXAM_CATALOG.competitive || []),
].filter((ex) => !isClass9(ex.id, ex.classLevel));

for (const ex of exams) {
  const exTotal = examQuestionCounts.get(ex.id) || 0;
  let chapterCount = 0;
  for (const sub of ex.subjects || []) {
    for (const ch of sub.chapters || []) {
      chapterCount++;
      const key = `${ex.id}|${sub.name}|${ch}`;
      const stats = chapterMap.get(key) || {
        total: 0,
        diff: { Foundation: 0, Standard: 0, Advanced: 0 },
        arch: Object.fromEntries(UI_SUPPORTED_ARCHETYPES.map((a) => [a, 0])),
      };
      all.push({
        key,
        exam: ex.id,
        classLevel: ex.classLevel ?? 'Competitive',
        subject: sub.name,
        chapter: ch,
        count: stats.total,
        examTotal: exTotal,
        diff: stats.diff,
        arch: stats.arch,
      });
    }
  }
  examMeta.set(ex.id, { exam: ex.id, total: exTotal, chapters: chapterCount });
}

const examTotalsSorted = [...examMeta.values()].sort(
  (a, b) => a.total - b.total || a.exam.localeCompare(b.exam)
);

function pickTargetDifficulty(diffCounts, rowIndex) {
  const zeroPriority = ['Advanced', 'Foundation', 'Standard'].filter(
    (d) => diffCounts[d] === 0
  );
  if (zeroPriority.length > 0) {
    if (
      zeroPriority.includes('Advanced') &&
      zeroPriority.includes('Foundation')
    ) {
      return rowIndex % 2 === 0 ? 'Advanced' : 'Foundation';
    }
    return zeroPriority[0];
  }
  return ['Advanced', 'Foundation', 'Standard'].sort(
    (a, b) => diffCounts[a] - diffCounts[b]
  )[0];
}

function pickTargetArchetype(row, rowIndex) {
  const valid = getValidArchetypes(row.exam, row.subject);
  const minCount = Math.min(...valid.map((a) => row.arch[a] || 0));
  const tied = valid.filter((a) => (row.arch[a] || 0) === minCount);
  return tied[rowIndex % tied.length];
}

// 4. Select 15 target slots:
//    - 5 slots (Exam-Balance Quota): lowest total-question exams, spreading cleanly across chapters
//    - 10 slots (Chapter-Floor Quota): 10 lowest-count non-Class-9 chapters globally
const selectedKeys = new Set();
const examBalanceSlots = [];

// Round-robin across the lowest total-question exams (sorted dynamically by projected total)
const projectedExamTotals = new Map(
  examTotalsSorted.map((e) => [e.exam, e.total])
);
while (examBalanceSlots.length < 5) {
  const candidateExams = [...projectedExamTotals.entries()].sort(
    (a, b) => a[1] - b[1] || a[0].localeCompare(b[0])
  );
  let picked = false;
  for (const [exId] of candidateExams) {
    const chCandidates = all
      .filter((r) => r.exam === exId && !selectedKeys.has(r.key))
      .sort(
        (a, b) =>
          a.count - b.count ||
          a.subject.localeCompare(b.subject) ||
          a.chapter.localeCompare(b.chapter)
      );
    if (chCandidates.length > 0) {
      const chosen = chCandidates[0];
      selectedKeys.add(chosen.key);
      examBalanceSlots.push({ ...chosen, quota: 'Exam-Balance' });
      projectedExamTotals.set(exId, projectedExamTotals.get(exId) + 1);
      picked = true;
      break;
    }
  }
  if (!picked) break;
}

const chapterFloorSlots = all
  .filter((r) => !selectedKeys.has(r.key))
  .sort(
    (a, b) =>
      a.count - b.count ||
      a.exam.localeCompare(b.exam) ||
      a.subject.localeCompare(b.subject) ||
      a.chapter.localeCompare(b.chapter)
  )
  .slice(0, 10)
  .map((r) => ({ ...r, quota: 'Chapter-Floor' }));

const selectedSlots = [...examBalanceSlots, ...chapterFloorSlots];
const minChapterCount = all.length
  ? Math.min(...all.map((r) => r.count))
  : 0;

console.log(`\nNon-Class-9 unique questions : ${qs.length}`);
console.log(`Non-Class-9 catalog chapters : ${all.length}`);
console.log(
  `Zero-count chapters          : ${all.filter((x) => x.count === 0).length}`
);
console.log(`Min chapter count (non-C9)   : ${minChapterCount}`);
console.log(
  `Global difficulty counts     : Foundation=${globalDiffCounts.Foundation}, Standard=${globalDiffCounts.Standard}, Advanced=${globalDiffCounts.Advanced}`
);
console.log('Global archetype counts      :');
for (const arch of UI_SUPPORTED_ARCHETYPES) {
  console.log(`  - ${arch}: ${globalArchCounts[arch] || 0}`);
}
console.log('\nExam totals (lowest first, Class 9 excluded):');
for (const e of examTotalsSorted) {
  console.log(
    `  - ${e.exam.padEnd(13)} : ${String(e.total).padStart(4)} questions (${e.chapters} chapters)`
  );
}

console.log('\n15 Target Slots (5 Exam-Balance + 10 Chapter-Floor):\n');
selectedSlots.forEach((r, i) => {
  const targetDiff = pickTargetDifficulty(r.diff, i);
  const targetType = pickTargetArchetype(r, i);
  console.log(
    `${String(i + 1).padStart(2)}. [${r.quota}] [ch=${r.count} | examTotal=${r.examTotal}] ${r.exam} | ${r.subject} | ${r.chapter}`
  );
  console.log(
    `    classLevel=${r.classLevel} | diff={F:${r.diff.Foundation}, S:${r.diff.Standard}, A:${r.diff.Advanced}} -> target_difficulty: ${targetDiff} | target_question_type: ${targetType}`
  );
});
