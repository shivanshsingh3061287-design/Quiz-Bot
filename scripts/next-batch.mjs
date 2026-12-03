/**
 * scripts/next-batch.mjs
 *
 * Reads EXAM_CATALOG from src/js/config.js and all current question data files
 * (src/data/questions.json + data/batches/*.json, deduplicated by id),
 * counts questions per chapter, builds a per-chapter difficulty & archetype
 * coverage matrix, and prints the 15 lowest-count chapters with their most
 * underrepresented difficulty tier and question_type.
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

const ALL_ARCHETYPES = [
  'Conceptual Single-Choice MCQ',
  'Multi-Step Numerical/Calculation',
  'Assertion-Reason',
  'Statement-I / Statement-II',
  'Match-the-Following',
  'Case/Data-Based',
  'Diagram/Application-Based',
];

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
  if (/Statement\s*(I|1)\b/i.test(stem) && /Statement\s*(II|2)\b/i.test(stem)) {
    return 'Statement-I / Statement-II';
  }
  if (/Match\s+(List|Column)/i.test(stem)) {
    return 'Match-the-Following';
  }
  if (/Case|Passage|Read the following|following data|table below/i.test(stem)) {
    return 'Case/Data-Based';
  }
  if (/diagram|graph|figure|circuit|ray|plot|flowchart|map/i.test(stem)) {
    return 'Diagram/Application-Based';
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
  const isVisual =
    /physics|chemistry|math|biology|science|geography|computer|reasoning|economy/.test(
      sub
    );

  return ALL_ARCHETYPES.filter((arch) => {
    if (arch === 'Multi-Step Numerical/Calculation' && !isStemOrQuant) {
      return false;
    }
    if (arch === 'Diagram/Application-Based' && !isVisual) {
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

const qs = [...byId.values()];

// 2. Build per-chapter stats & global difficulty counts
const globalDiffCounts = { Foundation: 0, Standard: 0, Advanced: 0 };
const chapterMap = new Map();

for (const q of qs) {
  const normDiff = normalizeDifficulty(q.difficulty);
  if (normDiff) globalDiffCounts[normDiff]++;

  const key = `${q.exam}|${q.subject}|${q.chapter}`;
  if (!chapterMap.has(key)) {
    chapterMap.set(key, {
      total: 0,
      diff: { Foundation: 0, Standard: 0, Advanced: 0 },
      arch: Object.fromEntries(ALL_ARCHETYPES.map((a) => [a, 0])),
    });
  }
  const entry = chapterMap.get(key);
  entry.total++;
  if (normDiff) entry.diff[normDiff]++;
  const arch = classifyArchetype(q);
  entry.arch[arch] = (entry.arch[arch] || 0) + 1;
}

// 3. Enumerate all chapters from EXAM_CATALOG
const all = [];
const exams = [
  ...(EXAM_CATALOG.boards || []),
  ...(EXAM_CATALOG.competitive || []),
];
for (const ex of exams) {
  for (const sub of ex.subjects || []) {
    for (const ch of sub.chapters || []) {
      const key = `${ex.id}|${sub.name}|${ch}`;
      const stats = chapterMap.get(key) || {
        total: 0,
        diff: { Foundation: 0, Standard: 0, Advanced: 0 },
        arch: Object.fromEntries(ALL_ARCHETYPES.map((a) => [a, 0])),
      };
      all.push({
        exam: ex.id,
        classLevel: ex.classLevel ?? 'Competitive',
        subject: sub.name,
        chapter: ch,
        count: stats.total,
        diff: stats.diff,
        arch: stats.arch,
      });
    }
  }
}

// Sort by count ascending, then by exam/subject/chapter alphabetically
all.sort(
  (a, b) =>
    a.count - b.count ||
    a.exam.localeCompare(b.exam) ||
    a.subject.localeCompare(b.subject) ||
    a.chapter.localeCompare(b.chapter)
);

function pickTargetDifficulty(diffCounts, rowIndex) {
  // Prioritize 0-count tiers: Advanced & Foundation first, then Standard
  const zeroPriority = ['Advanced', 'Foundation', 'Standard'].filter(
    (d) => diffCounts[d] === 0
  );
  if (zeroPriority.length > 0) {
    // Alternate between Advanced and Foundation when both are 0 so batches stay balanced
    if (zeroPriority.includes('Advanced') && zeroPriority.includes('Foundation')) {
      return rowIndex % 2 === 0 ? 'Advanced' : 'Foundation';
    }
    return zeroPriority[0];
  }
  // Otherwise pick the minimum-count tier (tie-break: Advanced -> Foundation -> Standard)
  return ['Advanced', 'Foundation', 'Standard'].sort(
    (a, b) => diffCounts[a] - diffCounts[b]
  )[0];
}

function pickTargetArchetype(row, rowIndex) {
  const valid = getValidArchetypes(row.exam, row.subject);
  const minCount = Math.min(...valid.map((a) => row.arch[a] || 0));
  const tied = valid.filter((a) => (row.arch[a] || 0) === minCount);
  // Rotate deterministically across tied archetypes so the 15-batch covers diverse types
  return tied[rowIndex % tied.length];
}

console.log(`\nTotal unique questions in DB : ${qs.length}`);
console.log(`Total catalog chapters       : ${all.length}`);
console.log(
  `Zero-count chapters          : ${all.filter((x) => x.count === 0).length}`
);
console.log(
  `Min chapter count            : ${all.length ? all[0].count : 0}`
);
console.log(
  `Global difficulty counts     : Foundation=${globalDiffCounts.Foundation}, Standard=${globalDiffCounts.Standard}, Advanced=${globalDiffCounts.Advanced}`
);
console.log('\nTop 15 lowest-count chapters with coverage gaps:\n');

all.slice(0, 15).forEach((r, i) => {
  const targetDiff = pickTargetDifficulty(r.diff, i);
  const targetType = pickTargetArchetype(r, i);
  console.log(
    `${String(i + 1).padStart(2)}. [${r.count}] ${r.exam} | ${r.subject} | ${r.chapter}`
  );
  console.log(
    `    classLevel=${r.classLevel} | diff={F:${r.diff.Foundation}, S:${r.diff.Standard}, A:${r.diff.Advanced}} -> target_difficulty: ${targetDiff} | target_question_type: ${targetType}`
  );
});
