/**
 * Generates a SQL seed file (supabase/seed.sql) from src/data/questions.json
 * splitting public stems (questions) from locked answer keys (question_keys).
 * Usage: node supabase/seed.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const questionsPath = path.resolve('src/data/questions.json');
const outPath = path.resolve('supabase/seed.sql');
const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));

const sqlEscape = (val) => {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
};

const lines = [
  '-- Auto-generated from src/data/questions.json',
  '-- Run after supabase/schema.sql to populate questions and locked question_keys',
  'begin;'
];

for (const q of questions) {
  const type = q.type === 'numerical' ? 'numerical' : 'mcq';
  const optionsSql = Array.isArray(q.options) ? `${sqlEscape(JSON.stringify(q.options))}::jsonb` : 'NULL';
  const correctIndexSql = typeof q.correctIndex === 'number' ? q.correctIndex : 'NULL';
  const numericalSql = q.numericalAnswer !== undefined && q.numericalAnswer !== null ? Number(q.numericalAnswer) : 'NULL';

  lines.push(`
insert into public.questions (id, exam, class_level, subject, chapter, syllabus_version, difficulty, type, question, options, expected_time_sec, source)
values (${sqlEscape(q.id)}, ${sqlEscape(q.exam)}, ${sqlEscape(q.classLevel)}, ${sqlEscape(q.subject)}, ${sqlEscape(q.chapter)}, ${sqlEscape(q.syllabusVersion)}, ${sqlEscape(q.difficulty)}, ${sqlEscape(type)}, ${sqlEscape(q.question)}, ${optionsSql}, ${Number(q.expectedTimeSec) || 60}, ${sqlEscape(q.source)})
on conflict (id) do update set
  exam = excluded.exam,
  class_level = excluded.class_level,
  subject = excluded.subject,
  chapter = excluded.chapter,
  syllabus_version = excluded.syllabus_version,
  difficulty = excluded.difficulty,
  type = excluded.type,
  question = excluded.question,
  options = excluded.options,
  expected_time_sec = excluded.expected_time_sec,
  source = excluded.source;

insert into public.question_keys (question_id, correct_index, numerical_answer, hint, explanation)
values (${sqlEscape(q.id)}, ${correctIndexSql}, ${numericalSql}, ${sqlEscape(q.hint)}, ${sqlEscape(q.explanation)})
on conflict (question_id) do update set
  correct_index = excluded.correct_index,
  numerical_answer = excluded.numerical_answer,
  hint = excluded.hint,
  explanation = excluded.explanation;`);
}

lines.push('commit;');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} with ${questions.length} questions and locked keys.`);
