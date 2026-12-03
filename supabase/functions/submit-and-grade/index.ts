import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

const EXAM_MARKING: Record<string, { correct: number; wrong: number }> = {
  'CBSE-9': { correct: 1, wrong: 0 },
  'CBSE-10': { correct: 1, wrong: 0 },
  'CBSE-11': { correct: 1, wrong: 0 },
  'CBSE-12': { correct: 1, wrong: 0 },
  'JEE-Main': { correct: 4, wrong: -1 },
  'NEET-UG': { correct: 4, wrong: -1 },
  'CUET-UG': { correct: 5, wrong: -1 },
  'SSC-CGL': { correct: 2, wrong: -0.5 },
  'UPSC-Prelims': { correct: 2, wrong: -0.66 }
};

function hasSelection(val: unknown): boolean {
  return val !== null && val !== undefined && String(val).trim() !== '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Missing Authorization header' }, 401);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    if (authErr || !user) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const {
      attemptId,
      responses = {},
      statuses = [],
      proctorViolations = 0,
      violationLogs = []
    } = await req.json();

    if (!attemptId) {
      return jsonResponse({ error: 'attemptId is required.' }, 400);
    }

    const { data: attempt, error: attErr } = await admin
      .from('test_attempts')
      .select('*')
      .eq('id', attemptId)
      .eq('user_id', user.id)
      .single();

    if (attErr || !attempt) {
      return jsonResponse({ error: 'Attempt not found.' }, 404);
    }
    if (attempt.status === 'submitted') {
      return jsonResponse({ error: 'Attempt already submitted and locked.' }, 409);
    }

    const nowMs = Date.now();
    const startedMs = new Date(attempt.started_at).getTime();
    const elapsedSec = Math.max(1, Math.floor((nowMs - startedMs) / 1000));
    if (elapsedSec > attempt.allocated_seconds + 30) {
      return jsonResponse({ error: 'Exam timer expired. Submission window closed.' }, 403);
    }
    const timeSpentSec = Math.min(attempt.allocated_seconds, elapsedSec);

    const qIds: string[] = attempt.question_ids || [];
    const { data: qRows } = await admin
      .from('questions')
      .select('id, chapter, type')
      .in('id', qIds);

    const { data: keyRows, error: keyErr } = await admin
      .from('question_keys')
      .select('question_id, correct_index, numerical_answer, hint, explanation')
      .in('question_id', qIds);

    if (keyErr || !keyRows) {
      return jsonResponse({ error: 'Failed to load answer keys.' }, 500);
    }

    const qMap = new Map((qRows || []).map((r) => [r.id, r]));
    const keyMap = new Map(keyRows.map((k) => [k.question_id, k]));
    const marking = EXAM_MARKING[attempt.exam_id] || { correct: 1, wrong: 0 };

    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    let score = 0;
    const chMap = new Map<string, { name: string; total: number; correct: number }>();

    const keysById: Record<string, {
      correctIndex: number | null;
      numericalAnswer: number | null;
      hint: string;
      explanation: string;
    }> = {};

    qIds.forEach((qId, idx) => {
      const q = qMap.get(qId);
      const k = keyMap.get(qId);
      if (!q || !k) return;

      keysById[qId] = {
        correctIndex: k.correct_index,
        numericalAnswer: k.numerical_answer !== null ? Number(k.numerical_answer) : null,
        hint: k.hint,
        explanation: k.explanation
      };

      const st = statuses[idx];
      const rawVal = responses[qId];
      const evaluated = (st === 'answered' || st === 'answered_marked') && hasSelection(rawVal);

      let isCorrect = false;
      if (evaluated) {
        if (q.type === 'numerical') {
          isCorrect = Number(String(rawVal).trim()) === Number(k.numerical_answer);
        } else {
          isCorrect = Number(rawVal) === Number(k.correct_index);
        }
        if (isCorrect) {
          correct++;
          score += marking.correct;
        } else {
          wrong++;
          score += marking.wrong;
        }
      } else {
        unattempted++;
      }

      if (!chMap.has(q.chapter)) {
        chMap.set(q.chapter, { name: q.chapter, total: 0, correct: 0 });
      }
      const ch = chMap.get(q.chapter)!;
      ch.total++;
      if (isCorrect) ch.correct++;
    });

    const attemptedCount = correct + wrong;
    const accuracy = attemptedCount > 0 ? Math.round((correct / attemptedCount) * 100) : 0;
    const maxScore = Math.round(qIds.length * marking.correct * 100) / 100;
    const cleanScore = Math.round(score * 100) / 100;

    const chapters = Array.from(chMap.values())
      .map((ch) => ({ ...ch, pct: Math.round((ch.correct / ch.total) * 100) }))
      .sort((a, b) => a.pct - b.pct);

    const { error: updErr } = await admin
      .from('test_attempts')
      .update({
        status: 'submitted',
        submitted_at: new Date(nowMs).toISOString(),
        time_spent_sec: timeSpentSec,
        score: cleanScore,
        max_score: maxScore,
        accuracy,
        correct_count: correct,
        wrong_count: wrong,
        unattempted_count: unattempted,
        proctor_violations: Number(proctorViolations) || 0,
        violation_logs: Array.isArray(violationLogs) ? violationLogs : [],
        responses,
        chapter_breakdown: chapters
      })
      .eq('id', attemptId)
      .eq('user_id', user.id);

    if (updErr) {
      return jsonResponse({ error: 'Failed to save graded attempt.' }, 500);
    }

    return jsonResponse({
      attemptId,
      score: cleanScore,
      maxScore,
      accuracy,
      correct,
      wrong,
      unattempted,
      timeSpentSec,
      chapters,
      keysById
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
