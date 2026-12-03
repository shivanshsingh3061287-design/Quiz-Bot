import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

const MAX_FREE_CBT_ATTEMPTS = 15;
const CBT_ENABLED_EXAMS = new Set(['JEE-Main', 'CUET-UG', 'SSC-CGL']);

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
    const body = await req.json();
    const {
      examId,
      subjectName = null,
      chapters = [],
      difficulty = 'All',
      numQuestions = 10,
      isFullExamScope = false,
      title = 'Official NTA CBT'
    } = body;

    if (!CBT_ENABLED_EXAMS.has(examId)) {
      return jsonResponse({ error: 'CBT mode is not enabled for this exam.' }, 400);
    }

    const { data: profile, error: profErr } = await admin
      .from('profiles')
      .select('role, cbt_sessions_used')
      .eq('id', user.id)
      .single();

    if (profErr || !profile) {
      return jsonResponse({ error: 'User profile not found.' }, 404);
    }

    const isUnlimited = profile.role === 'pro' || profile.role === 'admin';
    if (!isUnlimited && profile.cbt_sessions_used >= MAX_FREE_CBT_ATTEMPTS) {
      return jsonResponse({ error: 'Official CBT session quota reached (15/15).' }, 403);
    }

    let query = admin
      .from('questions')
      .select('id, exam, class_level, subject, chapter, syllabus_version, difficulty, type, question, options, expected_time_sec, source')
      .eq('exam', examId);

    if (!isFullExamScope && subjectName) {
      query = query.eq('subject', subjectName);
      if (Array.isArray(chapters) && chapters.length > 0) {
        query = query.in('chapter', chapters);
      }
    }
    if (difficulty && difficulty !== 'All') {
      query = query.eq('difficulty', difficulty);
    }

    const { data: pool, error: qErr } = await query;
    if (qErr || !pool || pool.length === 0) {
      return jsonResponse({ error: 'No matching questions found.' }, 404);
    }

    const count = Math.min(pool.length, Math.max(1, Number(numQuestions) || 1));
    let selected = [];

    if (isFullExamScope) {
      const bySubject = new Map<string, typeof pool>();
      for (const q of pool) {
        if (!bySubject.has(q.subject)) bySubject.set(q.subject, []);
        bySubject.get(q.subject)!.push(q);
      }
      const subjects = Array.from(bySubject.values());
      const perSub = Math.floor(count / Math.max(1, subjects.length));
      let remainder = count % Math.max(1, subjects.length);

      for (const subPool of subjects) {
        for (let i = subPool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [subPool[i], subPool[j]] = [subPool[j], subPool[i]];
        }
        const take = perSub + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder--;
        selected.push(...subPool.slice(0, take));
      }
      if (selected.length < count) {
        const pickedIds = new Set(selected.map((q) => q.id));
        const leftover = pool.filter((q) => !pickedIds.has(q.id));
        selected.push(...leftover.slice(0, count - selected.length));
      }
    } else {
      const shuffled = [...pool];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      selected = shuffled.slice(0, count);
    }
    const allocatedSeconds = selected.reduce((sum, q) => sum + (Number(q.expected_time_sec) || 60), 0);

    const { data: attempt, error: insErr } = await admin
      .from('test_attempts')
      .insert({
        user_id: user.id,
        exam_id: examId,
        title,
        mode: 'cbt',
        status: 'in_progress',
        question_ids: selected.map((q) => q.id),
        allocated_seconds: allocatedSeconds
      })
      .select('id, started_at')
      .single();

    if (insErr || !attempt) {
      return jsonResponse({ error: 'Failed to create CBT attempt.' }, 500);
    }

    let newQuotaCount = profile.cbt_sessions_used;
    if (!isUnlimited) {
      newQuotaCount += 1;
      await admin
        .from('profiles')
        .update({ cbt_sessions_used: newQuotaCount })
        .eq('id', user.id);
    }

    // Return ONLY public question stems/options — ZERO correctIndex, numericalAnswer, or explanation
    const sanitizedQuestions = selected.map((q) => ({
      id: q.id,
      exam: q.exam,
      classLevel: q.class_level,
      subject: q.subject,
      chapter: q.chapter,
      syllabusVersion: q.syllabus_version,
      difficulty: q.difficulty,
      type: q.type,
      question: q.question,
      options: q.options,
      expectedTimeSec: q.expected_time_sec,
      source: q.source
    }));

    return jsonResponse({
      attemptId: attempt.id,
      startedAt: attempt.started_at,
      allocatedSeconds,
      cbtSessionsUsed: newQuotaCount,
      questions: sanitizedQuestions
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
