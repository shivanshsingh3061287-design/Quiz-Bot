/* ============================================================================
   QUIZ BOT — SUPABASE CLIENT, AUTH & SERVER-SIDE EDGE FUNCTION HELPERS
   ============================================================================ */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const isDevOfflineMode = Boolean(import.meta.env.DEV && !isSupabaseConfigured);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

export async function signInWithGoogle() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) throw error;
}

export async function signInWithEmail(email, password) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signUpWithEmail(email, password, fullName) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName || email.split('@')[0] }
    }
  });
  if (error) throw error;
  return data;
}

export async function sendPasswordReset(email) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname
  });
  if (error) throw error;
}

export async function signOutUser() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function fetchUserProfile(userId) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, preferred_language, theme, cbt_sessions_used')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data;
}

export async function updateUserProfilePrefs(userId, prefs) {
  if (!supabase || !userId) return;
  await supabase.from('profiles').update(prefs).eq('id', userId);
}

export async function fetchUserAttempts(userId) {
  if (!supabase || !userId) return [];
  const { data, error } = await supabase
    .from('test_attempts')
    .select('id, exam_id, title, mode, status, started_at, submitted_at, score, max_score, accuracy, correct_count, wrong_count, unattempted_count, proctor_violations, chapter_breakdown')
    .eq('user_id', userId)
    .eq('status', 'submitted')
    .order('submitted_at', { ascending: false })
    .limit(25);
  if (error) return [];
  return data || [];
}

export async function recordPracticeAttempt(userId, payload) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from('test_attempts')
    .insert({
      user_id: userId,
      exam_id: payload.examId,
      title: payload.title,
      mode: 'practice',
      status: 'submitted',
      question_ids: payload.questionIds,
      started_at: payload.startedAt,
      submitted_at: new Date().toISOString(),
      allocated_seconds: payload.allocatedSeconds,
      time_spent_sec: payload.timeSpentSec,
      score: payload.score,
      max_score: payload.maxScore,
      accuracy: payload.accuracy,
      correct_count: payload.correct,
      wrong_count: payload.wrong,
      unattempted_count: payload.unattempted,
      proctor_violations: 0,
      responses: payload.responses,
      chapter_breakdown: payload.chapters
    })
    .select('id')
    .single();
  if (error) return null;
  return data;
}

export async function invokeStartCbtSession(payload) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.functions.invoke('start-cbt-session', { body: payload });
  if (error) throw new Error(error.message || 'Failed to start CBT session.');
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function invokeSubmitAndGrade(payload) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.functions.invoke('submit-and-grade', { body: payload });
  if (error) throw new Error(error.message || 'Failed to grade CBT session.');
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function invokeDeleteAccount() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.functions.invoke('delete-account', { body: {} });
  if (error) throw new Error(error.message || 'Failed to delete account.');
  if (data?.error) throw new Error(data.error);
  return data;
}
