#!/usr/bin/env node
/**
 * Quiz Bot — Question Batch Ingestion & Validation CLI
 * Reads chapter JSON files from data/batches/*.json, validates schema,
 * active 2026-27 exam/subject/chapter names, LaTeX escaping, and duplicates,
 * splits public stems from secret answer keys, and upserts into Supabase.
 *
 * Usage:
 *   node scripts/import-questions.mjs
 *   node scripts/import-questions.mjs --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { EXAM_CATALOG } from '../src/js/config.js';

const BATCH_DIR = path.resolve('data/batches');
const ENV_LOCAL_PATH = path.resolve('.env.local');
const DRY_RUN = process.argv.includes('--dry-run');

function loadEnvLocal(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const env = {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

function validateLatexString(text, fieldName, itemLabel) {
  const str = String(text);

  // Detect unescaped JSON backslashes that turned into control chars (\f, \t, \b, \r)
  if (/[\x08\x09\x0c\x0d]/.test(str)) {
    throw new Error(
      `${itemLabel} (${fieldName}): Detected control character (\\b, \\t, \\f, or \\r). Use double backslashes (\\\\frac, \\\\theta, \\\\right) in JSON.`
    );
  }

  // Check balanced $...$ and $$...$$ delimiters (ignoring escaped \$)
  let i = 0;
  let inDisplay = false;
  let inInline = false;
  let braceDepth = 0;

  while (i < str.length) {
    if (str[i] === '\\') {
      i += 2; // skip escaped char
      continue;
    }
    if (str[i] === '$') {
      if (str[i + 1] === '$' && !inInline) {
        if (inDisplay && braceDepth !== 0) {
          throw new Error(`${itemLabel} (${fieldName}): Unbalanced curly braces inside $$...$$ math block.`);
        }
        inDisplay = !inDisplay;
        braceDepth = 0;
        i += 2;
        continue;
      }
      if (!inDisplay) {
        if (inInline && braceDepth !== 0) {
          throw new Error(`${itemLabel} (${fieldName}): Unbalanced curly braces inside $...$ math span.`);
        }
        inInline = !inInline;
        braceDepth = 0;
        i += 1;
        continue;
      }
    }
    if (inInline || inDisplay) {
      if (str[i] === '{') braceDepth++;
      else if (str[i] === '}') {
        braceDepth--;
        if (braceDepth < 0) {
          throw new Error(`${itemLabel} (${fieldName}): Unexpected closing "}" inside LaTeX math.`);
        }
      }
    }
    i++;
  }

  if (inInline || inDisplay) {
    throw new Error(`${itemLabel} (${fieldName}): Unclosed LaTeX "$" or "$$" delimiter.`);
  }
}

function buildCatalogLookup() {
  const allExams = [...EXAM_CATALOG.boards, ...EXAM_CATALOG.competitive];
  const examMap = new Map();
  for (const ex of allExams) {
    const subMap = new Map();
    for (const sub of ex.subjects) {
      subMap.set(sub.name, new Set(sub.chapters || []));
    }
    examMap.set(ex.id, subMap);
  }
  return examMap;
}

async function main() {
  if (!fs.existsSync(BATCH_DIR)) {
    console.error(`Batch directory not found: ${BATCH_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(BATCH_DIR).filter(f => f.endsWith('.json')).sort();
  if (files.length === 0) {
    console.log(`No .json batch files found in ${BATCH_DIR}. Nothing to import.`);
    return;
  }

  const catalog = buildCatalogLookup();
  const validDiffs = new Set(['Foundation', 'Standard', 'Advanced']);
  const seenIds = new Set();
  const seenFingerprints = new Set();
  const publicRows = [];
  const keyRows = [];

  for (const file of files) {
    const fullPath = path.join(BATCH_DIR, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      throw new Error(`${file}: Invalid JSON — ${err.message}`);
    }

    const list = Array.isArray(parsed) ? parsed : [parsed];
    if (list.length === 0) {
      throw new Error(`${file}: JSON array cannot be empty.`);
    }

    list.forEach((item, idx) => {
      const label = `${file} #${idx + 1} (${item.id || 'no-id'})`;
      const isNumerical = item.type === 'numerical';

      const req = [
        'id', 'exam', 'classLevel', 'subject', 'chapter', 'syllabusVersion',
        'difficulty', 'expectedTimeSec', 'question', 'hint', 'explanation', 'source'
      ];
      for (const k of req) {
        if (item[k] === undefined || item[k] === null || String(item[k]).trim() === '') {
          throw new Error(`${label}: Missing required field "${k}".`);
        }
      }

      if (!catalog.has(item.exam)) {
        throw new Error(`${label}: Invalid exam ID "${item.exam}".`);
      }
      const subMap = catalog.get(item.exam);
      if (!subMap.has(item.subject)) {
        throw new Error(`${label}: Invalid subject "${item.subject}" for exam "${item.exam}".`);
      }
      const chapterSet = subMap.get(item.subject);
      if (!chapterSet.has(item.chapter)) {
        throw new Error(`${label}: Chapter "${item.chapter}" is not in the active 2026-27 syllabus for ${item.exam} -> ${item.subject}.`);
      }

      if (!validDiffs.has(item.difficulty)) {
        throw new Error(`${label}: Invalid difficulty "${item.difficulty}".`);
      }

      if (isNumerical) {
        if (item.numericalAnswer === undefined || item.numericalAnswer === null || Number.isNaN(Number(item.numericalAnswer))) {
          throw new Error(`${label}: Numerical question requires a valid numeric "numericalAnswer".`);
        }
      } else {
        if (!Array.isArray(item.options) || item.options.length !== 4) {
          throw new Error(`${label}: "options" must be an array of exactly 4 strings.`);
        }
        if (typeof item.correctIndex !== 'number' || item.correctIndex < 0 || item.correctIndex > 3) {
          throw new Error(`${label}: "correctIndex" must be 0, 1, 2, or 3.`);
        }
        item.options.forEach((opt, oi) => validateLatexString(opt, `options[${oi}]`, label));
      }

      validateLatexString(item.question, 'question', label);
      validateLatexString(item.hint, 'hint', label);
      validateLatexString(item.explanation, 'explanation', label);

      const id = String(item.id).trim();
      if (seenIds.has(id)) {
        throw new Error(`${label}: Duplicate question id "${id}".`);
      }
      seenIds.add(id);

      const fingerprint = `${item.exam}|${item.subject}|${String(item.question).trim().toLowerCase()}`;
      if (seenFingerprints.has(fingerprint)) {
        throw new Error(`${label}: Duplicate question text detected in batch.`);
      }
      seenFingerprints.add(fingerprint);

      publicRows.push({
        id,
        exam: item.exam,
        class_level: item.classLevel,
        subject: item.subject,
        chapter: item.chapter,
        syllabus_version: item.syllabusVersion,
        difficulty: item.difficulty,
        type: isNumerical ? 'numerical' : 'mcq',
        question: item.question,
        options: isNumerical ? null : item.options,
        expected_time_sec: Math.max(15, Number(item.expectedTimeSec) || 60),
        source: item.source
      });

      keyRows.push({
        question_id: id,
        correct_index: isNumerical ? null : item.correctIndex,
        numerical_answer: isNumerical ? Number(item.numericalAnswer) : null,
        hint: item.hint,
        explanation: item.explanation
      });
    });
  }

  console.log(`Validated ${publicRows.length} question(s) across ${files.length} batch file(s) with 0 errors.`);

  if (DRY_RUN) {
    console.log('--dry-run enabled: skipping Supabase upsert.');
    return;
  }

  const envLocal = loadEnvLocal(ENV_LOCAL_PATH);
  const supabaseUrl = envLocal.SUPABASE_URL || envLocal.VITE_SUPABASE_URL || process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = envLocal.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY in .env.local.');
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  // Check against existing DB rows for text-level duplicates with different IDs
  const { data: existingRows, error: fetchErr } = await admin
    .from('questions')
    .select('id, exam, subject, question');
  if (fetchErr) {
    throw new Error(`Failed to query existing questions: ${fetchErr.message}`);
  }

  const dbFingerprints = new Map(
    (existingRows || []).map(r => [`${r.exam}|${r.subject}|${String(r.question).trim().toLowerCase()}`, r.id])
  );
  for (const row of publicRows) {
    const fp = `${row.exam}|${row.subject}|${String(row.question).trim().toLowerCase()}`;
    const existingId = dbFingerprints.get(fp);
    if (existingId && existingId !== row.id) {
      throw new Error(`Duplicate question text already exists in Supabase under id "${existingId}" (batch id: "${row.id}").`);
    }
  }

  const CHUNK_SIZE = 100;
  for (let i = 0; i < publicRows.length; i += CHUNK_SIZE) {
    const qSlice = publicRows.slice(i, i + CHUNK_SIZE);
    const kSlice = keyRows.slice(i, i + CHUNK_SIZE);

    const { error: qUpErr } = await admin.from('questions').upsert(qSlice, { onConflict: 'id' });
    if (qUpErr) throw new Error(`Failed upserting questions: ${qUpErr.message}`);

    const { error: kUpErr } = await admin.from('question_keys').upsert(kSlice, { onConflict: 'question_id' });
    if (kUpErr) throw new Error(`Failed upserting question_keys: ${kUpErr.message}`);
  }

  console.log(`Successfully upserted ${publicRows.length} question(s) and locked keys into Supabase.`);
}

main().catch((err) => {
  console.error('Ingestion failed:', err.message);
  process.exit(1);
});
