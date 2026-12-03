/* ============================================================================
   QUIZ BOT — STATE STORE, PURE UTILITIES & QUESTION BANK ENGINE
   ============================================================================ */
import seedQuestionsData from '../data/questions.json';
import {
  STORAGE_KEYS,
  MAX_FREE_CBT_ATTEMPTS,
  DIFF_KEYS,
  ICONS,
  I18N,
  EXAM_CATALOG
} from './config.js';

function loadCustomDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.customDb);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export const state = {
  theme: localStorage.getItem(STORAGE_KEYS.theme) || 'light',
  lang: localStorage.getItem(STORAGE_KEYS.lang) || 'en',
  view: 'onboarding', // 'onboarding' | 'hub' | 'exam' | 'analytics'
  categoryTab: 'boards', // 'boards' | 'competitive'
  selectedExamId: 'CBSE-10',
  selectedSubjectName: 'Science',
  selectedChapters: [],
  chaptersClearedManually: false,
  isFullExamScope: false,

  seedQuestions: Array.isArray(seedQuestionsData) ? seedQuestionsData : [],
  dataSourceLabel: 'src/data/questions.json (Verified Bank)',
  customQuestions: loadCustomDb(),

  cbtUsesCount: Number(localStorage.getItem(STORAGE_KEYS.cbtUses) || 0),
  cbtProUnlocked: localStorage.getItem(STORAGE_KEYS.cbtPro) === 'true',

  configModal: {
    open: false,
    difficultyIdx: 0,
    numQuestions: 10,
    mode: 'practice'
  },

  dbModal: {
    open: false,
    inputText: '',
    errorMsg: ''
  },

  proGateModalOpen: false,
  doubtModal: {
    open: false,
    promptText: ''
  },

  legalModal: {
    open: false,
    tab: 'copyright' // 'copyright' | 'terms' | 'privacy' | 'shortcuts'
  },

  auth: {
    initialized: false,
    user: null,
    profile: null,
    attempts: [],
    isGuest: false
  },

  authModal: {
    open: false,
    tab: 'signin', // 'signin' | 'signup' | 'reset'
    email: '',
    password: '',
    fullName: '',
    errorMsg: '',
    infoMsg: '',
    busy: false
  },

  profileDrawerOpen: false,
  deleteConfirmOpen: false,

  session: null,
  timerInterval: null,
  analyticsFilter: 'all'
};

export function getAllQuestions() {
  return [...state.seedQuestions, ...state.customQuestions];
}

export function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

export function escapeHtml(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const p = n => String(n).padStart(2, '0');
  return h > 0 ? `${p(h)}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`;
}

export function formatDurationHuman(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r}s`;
  if (r === 0) return `${m} min`;
  return `${m}m ${r}s`;
}

export function getAllExams() {
  return [...EXAM_CATALOG.boards, ...EXAM_CATALOG.competitive];
}

export function getExamById(id) {
  return getAllExams().find(e => e.id === id) || EXAM_CATALOG.boards[1];
}

export function getExamQuestionCount(examId) {
  return getAllQuestions().filter(q => q.exam === examId).length;
}

export function getSubjectQuestionCount(examId, subjectName) {
  return getAllQuestions().filter(q => q.exam === examId && q.subject === subjectName).length;
}

export function getChaptersForSubject(examId, subjectName) {
  const exam = getExamById(examId);
  const subjectObj = exam.subjects.find(s => s.name === subjectName);
  const map = new Map();

  if (subjectObj && Array.isArray(subjectObj.chapters)) {
    subjectObj.chapters.forEach(chName => {
      map.set(chName, { name: chName, count: 0 });
    });
  }

  const qs = getAllQuestions().filter(q => q.exam === examId && q.subject === subjectName);
  qs.forEach(q => {
    if (!map.has(q.chapter)) {
      map.set(q.chapter, { name: q.chapter, count: 0 });
    }
    map.get(q.chapter).count++;
  });

  return Array.from(map.values());
}

export function getRemainingFreeCbtCount() {
  const used = state.auth.profile ? Number(state.auth.profile.cbt_sessions_used || 0) : state.cbtUsesCount;
  return Math.max(0, MAX_FREE_CBT_ATTEMPTS - used);
}

export function getFilteredPool() {
  const exam = getExamById(state.selectedExamId);
  let pool = getAllQuestions().filter(q => q.exam === exam.id);
  if (!state.isFullExamScope && state.selectedSubjectName) {
    pool = pool.filter(q => q.subject === state.selectedSubjectName);
    if (state.selectedChapters.length > 0) {
      pool = pool.filter(q => state.selectedChapters.includes(q.chapter));
    }
  }
  const diff = DIFF_KEYS[state.configModal.difficultyIdx];
  if (diff !== 'All') {
    pool = pool.filter(q => q.difficulty === diff);
  }
  return pool;
}

export function estimateFairDuration(pool, count) {
  if (!pool.length || count <= 0) return 0;
  const totalPoolTime = pool.reduce((sum, q) => sum + (Number(q.expectedTimeSec) || 60), 0);
  if (count >= pool.length) return totalPoolTime;
  return Math.round((totalPoolTime / pool.length) * count);
}

export function cbtHasSelection(val) {
  if (val === null || val === undefined) return false;
  const str = String(val).trim();
  if (str === '' || str === '-' || str === '.' || str === '-.') return false;
  return !Number.isNaN(Number(str));
}

export function showToast(message, variant = 'info') {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const styles = {
    info: 'bg-slate-900/95 border-slate-700 text-slate-100',
    success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100',
    warn: 'bg-amber-950/95 border-amber-500/60 text-amber-100',
    danger: 'bg-red-950/95 border-red-500/80 text-red-100'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 backdrop-blur-md ${styles[variant] || styles.info}`;
  el.innerHTML = `<span class="shrink-0">${variant === 'danger' ? ICONS.shield : ICONS.bolt}</span><span>${escapeHtml(message)}</span>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 200ms ease';
    setTimeout(() => el.remove(), 220);
  }, 3600);
}

export function copyToClipboardSafe(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => {});
    return true;
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

export function computeAnalytics(session) {
  const { exam, mode, questions, serverGradedResult } = session;
  const plus = exam.marking.correct;
  const minus = exam.marking.wrong;

  if (serverGradedResult) {
    const keysById = serverGradedResult.keysById || {};
    const items = questions.map((q, idx) => {
      const k = keysById[q.id] || {};
      const hydratedQ = {
        ...q,
        correctIndex: k.correctIndex,
        numericalAnswer: k.numericalAnswer,
        hint: k.hint || '',
        explanation: k.explanation || ''
      };
      const st = session.cbtStatuses[idx];
      const hasAns = (st === 'answered' || st === 'answered_marked') && cbtHasSelection(session.cbtCommitted[q.id]);
      const userVal = hasAns ? session.cbtCommitted[q.id] : undefined;
      let outcome = 'unattempted';
      let delta = 0;

      if (hasAns) {
        const isRight = q.type === 'numerical'
          ? Number(String(userVal).trim()) === Number(k.numericalAnswer)
          : Number(userVal) === Number(k.correctIndex);
        outcome = isRight ? 'correct' : 'incorrect';
        delta = isRight ? plus : minus;
      }
      return { q: hydratedQ, idx, userVal, outcome, delta };
    });

    const chapters = serverGradedResult.chapters || [];
    const weakest = chapters.length > 0 && chapters[0].pct < 100 ? chapters[0] : null;
    const attemptedCount = (serverGradedResult.correct || 0) + (serverGradedResult.wrong || 0);
    const avgTimePerQ = attemptedCount > 0
      ? Math.round((serverGradedResult.timeSpentSec || 1) / attemptedCount)
      : 0;

    return {
      score: serverGradedResult.score,
      maxScore: serverGradedResult.maxScore,
      correct: serverGradedResult.correct,
      wrong: serverGradedResult.wrong,
      unattempted: serverGradedResult.unattempted,
      accuracy: serverGradedResult.accuracy,
      timeSpentSec: serverGradedResult.timeSpentSec,
      avgTimePerQ,
      weakest,
      chapters,
      items
    };
  }

  let correct = 0;
  let wrong = 0;
  let unattempted = 0;
  let score = 0;

  const chMap = new Map();
  const items = questions.map((q, idx) => {
    let userVal = undefined;
    let evaluated = false;

    if (mode === 'practice') {
      userVal = session.practiceAnswers[q.id];
      evaluated = userVal !== undefined;
    } else {
      const st = session.cbtStatuses[idx];
      if ((st === 'answered' || st === 'answered_marked') && cbtHasSelection(session.cbtCommitted[q.id])) {
        userVal = session.cbtCommitted[q.id];
        evaluated = true;
      }
    }

    let outcome = 'unattempted';
    let delta = 0;
    let isRight = false;

    if (evaluated) {
      if (mode === 'cbt' && q.type === 'numerical') {
        isRight = Number(String(userVal).trim()) === Number(q.numericalAnswer);
      } else {
        isRight = Number(userVal) === q.correctIndex;
      }
      if (isRight) {
        outcome = 'correct';
        correct++;
        delta = plus;
        score += plus;
      } else {
        outcome = 'incorrect';
        wrong++;
        delta = minus;
        score += minus;
      }
    } else {
      unattempted++;
    }

    if (!chMap.has(q.chapter)) {
      chMap.set(q.chapter, { name: q.chapter, total: 0, correct: 0 });
    }
    const c = chMap.get(q.chapter);
    c.total++;
    if (outcome === 'correct') c.correct++;

    return { q, idx, userVal, outcome, delta };
  });

  const attempted = correct + wrong;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const maxScore = Math.round(questions.length * plus * 100) / 100;
  const cleanScore = Math.round(score * 100) / 100;
  const timeSpentSec = Math.min(
    session.allocatedSeconds,
    Math.max(1, session.allocatedSeconds - session.remainingSeconds)
  );
  const avgTimePerQ = attempted > 0 ? Math.round(timeSpentSec / attempted) : 0;

  const chapters = Array.from(chMap.values()).map(ch => ({
    ...ch,
    pct: Math.round((ch.correct / ch.total) * 100)
  }));
  chapters.sort((a, b) => a.pct - b.pct);
  const weakest = chapters.length > 0 && chapters[0].pct < 100 ? chapters[0] : null;

  return {
    score: cleanScore,
    maxScore,
    correct,
    wrong,
    unattempted,
    accuracy,
    timeSpentSec,
    avgTimePerQ,
    weakest,
    chapters,
    items
  };
}

export function validateAndImportQuestions(raw) {
  state.dbModal.errorMsg = '';
  try {
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    if (list.length === 0) throw new Error('JSON array cannot be empty.');

    const req = [
      'id', 'exam', 'classLevel', 'subject', 'chapter', 'syllabusVersion',
      'difficulty', 'expectedTimeSec', 'question', 'options', 'correctIndex',
      'hint', 'explanation', 'source'
    ];
    const validDiffs = ['Foundation', 'Standard', 'Advanced'];
    const validExamIds = new Set(getAllExams().map(e => e.id));
    const existingIds = new Set(getAllQuestions().map(q => q.id));
    const existingTexts = new Set(
      getAllQuestions().map(q => `${q.exam}|${q.subject}|${String(q.question).trim().toLowerCase()}`)
    );

    const clean = [];
    let skippedDupes = 0;

    list.forEach((item, idx) => {
      for (const k of req) {
        if (item[k] === undefined || item[k] === null || item[k] === '') {
          throw new Error(`Item #${idx + 1} is missing required field "${k}".`);
        }
      }
      if (!validExamIds.has(item.exam)) {
        throw new Error(`Item #${idx + 1}: unknown exam "${item.exam}". Valid IDs: ${Array.from(validExamIds).join(', ')}`);
      }
      if (!Array.isArray(item.options) || item.options.length !== 4) {
        throw new Error(`Item #${idx + 1}: "options" must be an array of 4 strings.`);
      }
      if (typeof item.correctIndex !== 'number' || item.correctIndex < 0 || item.correctIndex > 3) {
        throw new Error(`Item #${idx + 1}: "correctIndex" must be 0, 1, 2, or 3.`);
      }
      if (!validDiffs.includes(item.difficulty)) {
        throw new Error(`Item #${idx + 1}: "difficulty" must be Foundation, Standard, or Advanced.`);
      }

      const fingerprint = `${item.exam}|${item.subject}|${String(item.question).trim().toLowerCase()}`;
      if (existingTexts.has(fingerprint)) {
        skippedDupes++;
        return;
      }
      existingTexts.add(fingerprint);

      let id = String(item.id);
      if (existingIds.has(id)) id = `${id}_${Date.now()}_${idx}`;
      existingIds.add(id);

      clean.push({
        ...item,
        id,
        expectedTimeSec: Math.max(15, Number(item.expectedTimeSec) || 60)
      });
    });

    if (clean.length === 0 && skippedDupes > 0) {
      showToast(`Skipped ${skippedDupes} duplicate question(s).`, 'warn');
      return true;
    }

    state.customQuestions = [...state.customQuestions, ...clean];
    localStorage.setItem(STORAGE_KEYS.customDb, JSON.stringify(state.customQuestions));
    state.dbModal.inputText = '';
    const msg = skippedDupes > 0
      ? `Added ${clean.length} question(s) (${skippedDupes} duplicate skipped).`
      : `Added ${clean.length} question(s) to Question Bank.`;
    showToast(msg, 'success');
    return true;
  } catch (err) {
    state.dbModal.errorMsg = err.message || 'Invalid JSON syntax.';
    return false;
  }
}

export function exportFullJson() {
  const blob = new Blob([JSON.stringify(getAllQuestions(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'quiz-bot-question-bank.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Exported quiz-bot-question-bank.json', 'success');
}
