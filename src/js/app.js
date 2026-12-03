/* ============================================================================
   QUIZ BOT — APPLICATION CONTROLLER, TARGETED DOM UPDATES & EVENT DELEGATION
   ============================================================================ */
import '../styles/styles.css';
import renderMathInElement from 'katex/contrib/auto-render';

import {
  STORAGE_KEYS,
  MAX_FREE_CBT_ATTEMPTS,
  DIFF_KEYS,
  ICONS,
  EXAM_CATALOG,
  SCHEMA_TEMPLATE
} from './config.js';

import {
  state,
  t,
  escapeHtml,
  formatClock,
  getExamById,
  getChaptersForSubject,
  getFilteredPool,
  cbtHasSelection,
  showToast,
  copyToClipboardSafe,
  computeAnalytics,
  validateAndImportQuestions,
  exportFullJson
} from './state.js';

import {
  isSupabaseConfigured,
  isDevOfflineMode,
  supabase,
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  sendPasswordReset,
  signOutUser,
  fetchUserProfile,
  updateUserProfilePrefs,
  fetchUserAttempts,
  recordPracticeAttempt,
  invokeStartCbtSession,
  invokeSubmitAndGrade,
  invokeDeleteAccount
} from './supabase.js';

import {
  AmbientBackdrop,
  requestCbtFullscreen,
  exitCbtFullscreen,
  bindProctoringListeners
} from './proctor.js';

import {
  renderOnboarding,
  renderHub,
  renderPracticeMode,
  renderOfficialCbtMode,
  renderAnalytics,
  renderConfigPoolBody,
  renderModals
} from './views.js';

/* --------------------------------------------------------------------------
   1. KATEX + FULL & MODAL RENDERERS
   -------------------------------------------------------------------------- */
function renderMathWithKatex(rootEl = document.body) {
  if (typeof renderMathInElement === 'function') {
    try {
      renderMathInElement(rootEl, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (e) {}
  }
}

function renderModalsOnly() {
  const modalRoot = document.getElementById('modalRoot');
  if (!modalRoot) return;
  modalRoot.innerHTML = renderModals();
  renderMathWithKatex(modalRoot);
}

function render() {
  const app = document.getElementById('app');
  const modalRoot = document.getElementById('modalRoot');
  const isDark = state.theme === 'dark';

  document.documentElement.lang = state.lang === 'hi' ? 'hi' : 'en';
  if (isDark) document.documentElement.classList.add('dark-theme');
  else document.documentElement.classList.remove('dark-theme');

  if (state.view === 'exam') {
    AmbientBackdrop.stop();
    if (state.session.mode === 'cbt') {
      document.body.className = 'cbt-active bg-[#F3F4F6] text-gray-900 min-h-screen';
    } else {
      document.body.className = isDark
        ? 'bg-[#070B14] text-slate-100 min-h-screen'
        : 'bg-slate-50 text-slate-900 min-h-screen';
    }
  } else {
    document.body.className = isDark
      ? 'bg-[#070B14] text-slate-50 min-h-screen selection:bg-indigo-500/35 selection:text-white'
      : 'bg-slate-50 text-slate-900 min-h-screen selection:bg-indigo-500/20 selection:text-indigo-950';
    AmbientBackdrop.start();
  }

  if (state.view === 'onboarding') {
    app.innerHTML = renderOnboarding();
  } else if (state.view === 'hub') {
    app.innerHTML = renderHub();
  } else if (state.view === 'exam') {
    app.innerHTML = state.session.mode === 'cbt' ? renderOfficialCbtMode() : renderPracticeMode();
  } else if (state.view === 'analytics') {
    app.innerHTML = renderAnalytics();
  }

  modalRoot.innerHTML = renderModals();
  renderMathWithKatex(document.body);
}

/* --------------------------------------------------------------------------
   2. TARGETED DOM UPDATES (NO FULL-PAGE RE-RENDER ON SMALL INTERACTIONS)
   -------------------------------------------------------------------------- */
function updateCbtRadioUI(selectedIdx) {
  const s = state.session;
  if (!s || s.mode !== 'cbt') return;
  s.cbtTempSelection = selectedIdx;

  const container = document.getElementById('cbtOptionsContainer');
  if (!container) return;

  const labels = container.querySelectorAll('.cbt-option-label');
  labels.forEach(label => {
    const idx = Number(label.dataset.optionIdx);
    const isSelected = idx === selectedIdx;
    const radio = label.querySelector('input[type="radio"]');
    if (radio) radio.checked = isSelected;

    label.classList.toggle('bg-blue-50', isSelected);
    label.classList.toggle('border-[#2563EB]', isSelected);
    label.classList.toggle('bg-white', !isSelected);
    label.classList.toggle('border-gray-300', !isSelected);
    label.classList.toggle('hover:bg-gray-50', !isSelected);
  });
}

function updateCbtKeypadUI(key) {
  const s = state.session;
  if (!s || s.mode !== 'cbt') return;

  let cur = s.cbtTempSelection !== null ? String(s.cbtTempSelection) : '';
  if (key === '⌫') {
    cur = cur.slice(0, -1);
  } else if (key === '-' && cur.length > 0) {
    return;
  } else if (key === '.' && cur.includes('.')) {
    return;
  } else if (cur.length >= 12) {
    return;
  } else {
    cur += key;
  }

  s.cbtTempSelection = cur === '' ? null : cur;
  const input = document.getElementById('cbtNumericalInput');
  if (input) input.value = s.cbtTempSelection !== null ? s.cbtTempSelection : '';
}

function toggleChapterInPlace(chapterName, btnEl) {
  if (btnEl && Number(btnEl.dataset.count) === 0) return;

  const isDark = state.theme === 'dark';
  const exists = state.selectedChapters.includes(chapterName);
  if (exists) {
    state.selectedChapters = state.selectedChapters.filter(c => c !== chapterName);
  } else {
    state.selectedChapters = [...state.selectedChapters, chapterName];
  }
  state.chaptersClearedManually = state.selectedChapters.length === 0;
  const checked = !exists;

  if (btnEl) {
    btnEl.setAttribute('aria-pressed', String(checked));
    btnEl.className = `chapter-btn px-3.5 py-3 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
      checked
        ? (isDark ? 'bg-indigo-500/15 border-sky-400/50 text-white' : 'bg-indigo-50/70 border-indigo-600 text-slate-900')
        : (isDark ? 'bg-transparent border-white/[0.07] hover:border-white/[0.15] text-slate-300' : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700')
    }`;
    const checkBox = btnEl.querySelector('.chapter-check');
    if (checkBox) {
      checkBox.className = `chapter-check w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
        checked
          ? (isDark ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-indigo-600 border-indigo-600 text-white')
          : (isDark ? 'border-slate-600' : 'border-slate-300 bg-white')
      }`;
      checkBox.innerHTML = checked ? ICONS.check : '';
    }
  }

  const chapters = getChaptersForSubject(state.selectedExamId, state.selectedSubjectName);
  const selectedQsCount = chapters
    .filter(c => state.selectedChapters.includes(c.name))
    .reduce((sum, c) => sum + c.count, 0);

  const summaryEl = document.getElementById('chapterSelectionSummary');
  if (summaryEl) {
    summaryEl.innerHTML = `<span class="font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">${state.selectedChapters.length}</span> ${escapeHtml(t('chaptersSelected'))} • <span class="font-semibold ${isDark ? 'text-sky-400' : 'text-indigo-600'}">${selectedQsCount}</span> ${escapeHtml(t('qsLabel'))}`;
  }

  const cfgBtn = document.getElementById('configureTestBtn');
  if (cfgBtn) {
    cfgBtn.disabled = selectedQsCount === 0;
    cfgBtn.className = `px-6 py-3 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 ${
      selectedQsCount > 0
        ? 'btn-primary cursor-pointer'
        : (isDark ? 'bg-white/[0.05] text-slate-500 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed')
    }`;
  }
}
let sliderSnapRaf = null;
let launchInProgress = false;

function updateConfigModalInPlace() {
  if (!state.configModal.open) return;
  const isDark = state.theme === 'dark';
  const exam = getExamById(state.selectedExamId);
  const pool = getFilteredPool();
  const maxQ = pool.length;

  const diffNames = [t('diffAll'), t('diffFoundation'), t('diffStandard'), t('diffAdvanced')];
  const diffLabel = document.getElementById('configDiffLabel');
  if (diffLabel) {
    diffLabel.textContent = diffNames[state.configModal.difficultyIdx] || diffNames[0];
  }

  const poolBody = document.getElementById('configPoolBody');
  if (poolBody) {
    poolBody.innerHTML = renderConfigPoolBody();
  }

  const practiceBtn = document.getElementById('configModePractice');
  if (practiceBtn) {
    const isPractice = state.configModal.mode === 'practice';
    practiceBtn.setAttribute('aria-pressed', String(isPractice));
    practiceBtn.className = `p-4 rounded-2xl border text-left cursor-pointer ${
      isPractice
        ? (isDark ? 'bg-indigo-500/15 border-sky-400/60' : 'bg-indigo-50/70 border-indigo-600')
        : (isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-white border-slate-200')
    }`;
  }

  const cbtBtn = document.getElementById('configModeCbt');
  if (cbtBtn && exam.cbtEnabled) {
    const isCbt = state.configModal.mode === 'cbt';
    cbtBtn.setAttribute('aria-pressed', String(isCbt));
    cbtBtn.className = `p-4 rounded-2xl border text-left cursor-pointer ${
      isCbt
        ? (isDark ? 'bg-indigo-500/15 border-sky-400/60' : 'bg-indigo-50/70 border-indigo-600')
        : (isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-white border-slate-200')
    }`;
  }

  const launchBtn = document.getElementById('configLaunchBtn');
  if (launchBtn) {
    launchBtn.disabled = maxQ === 0 || launchInProgress;
    launchBtn.className = `px-6 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 ${
      maxQ > 0 && !launchInProgress
        ? 'btn-primary cursor-pointer'
        : (isDark ? 'bg-white/[0.05] text-slate-500 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed')
    }`;
  }
}

function snapConfigSlider(inputEl, forcedTarget = null) {
  if (!inputEl) return;
  if (sliderSnapRaf) cancelAnimationFrame(sliderSnapRaf);

  const start = parseFloat(inputEl.value);
  const target = forcedTarget !== null
    ? Math.min(3, Math.max(0, forcedTarget))
    : Math.min(3, Math.max(0, Math.round(start)));
  const duration = 140;
  const startTime = performance.now();

  if (state.configModal.difficultyIdx !== target) {
    state.configModal.difficultyIdx = target;
    const pool = getFilteredPool();
    state.configModal.numQuestions = Math.min(10, Math.max(1, pool.length));
    updateConfigModalInPlace();
  }

  function tick(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = start + (target - start) * eased;
    inputEl.value = String(current);
    inputEl.style.setProperty('--slider-pct', `${(current / 3) * 100}%`);
    if (progress < 1) {
      sliderSnapRaf = requestAnimationFrame(tick);
    } else {
      inputEl.value = String(target);
      inputEl.style.setProperty('--slider-pct', `${(target / 3) * 100}%`);
      sliderSnapRaf = null;
    }
  }
  sliderSnapRaf = requestAnimationFrame(tick);
}
/* --------------------------------------------------------------------------
   3. ASSESSMENT LIFECYCLE & TIMER
   -------------------------------------------------------------------------- */
function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function startTimer() {
  stopTimer();
  state.timerInterval = setInterval(() => {
    if (!state.session || state.session.finished) {
      stopTimer();
      return;
    }
    state.session.remainingSeconds -= 1;
    const el = document.getElementById('liveClock');
    if (el) {
      el.textContent = formatClock(state.session.remainingSeconds);
      if (state.session.remainingSeconds <= 60) el.classList.add('text-red-500');
    }
    if (state.session.remainingSeconds <= 0) {
      state.session.remainingSeconds = 0;
      finishAssessment(true);
    }
  }, 1000);
}

async function finishAssessment(autoSub = false) {
  if (!state.session || state.session.finished) return;
  stopTimer();
  state.session.finished = true;
  state.session.showSubmitModal = false;
  state.session.securityWarningOpen = false;
  exitCbtFullscreen();
  state.analyticsFilter = 'all';

  if (state.session.mode === 'cbt' && state.session.serverAttemptId && isSupabaseConfigured) {
    try {
      showToast('Grading exam securely on server...', 'info');
      const graded = await invokeSubmitAndGrade({
        attemptId: state.session.serverAttemptId,
        responses: state.session.cbtCommitted,
        statuses: state.session.cbtStatuses,
        proctorViolations: state.session.tabViolations,
        violationLogs: state.session.violationLogs
      });
      state.session.serverGradedResult = graded;
      if (state.auth.user) {
        state.auth.attempts = await fetchUserAttempts(state.auth.user.id);
      }
    } catch (err) {
      showToast(err.message || 'Server grading failed.', 'danger');
    }
  } else if (state.session.mode === 'practice' && state.auth.user && isSupabaseConfigured) {
    const a = computeAnalytics(state.session);
    await recordPracticeAttempt(state.auth.user.id, {
      examId: state.session.exam.id,
      title: state.session.title,
      questionIds: state.session.questions.map(q => q.id),
      startedAt: state.session.startedAtIso || new Date().toISOString(),
      allocatedSeconds: state.session.allocatedSeconds,
      timeSpentSec: a.timeSpentSec,
      score: a.score,
      maxScore: a.maxScore,
      accuracy: a.accuracy,
      correct: a.correct,
      wrong: a.wrong,
      unattempted: a.unattempted,
      responses: state.session.practiceAnswers,
      chapters: a.chapters
    });
    state.auth.attempts = await fetchUserAttempts(state.auth.user.id);
  }

  state.view = 'analytics';
  if (autoSub) showToast('Test submitted automatically.', 'warn');
  render();
}

function openConfigurator(fullExam = false) {
  state.isFullExamScope = fullExam;
  const exam = getExamById(state.selectedExamId);
  state.configModal.open = true;
  state.configModal.difficultyIdx = 0;
  const pool = getFilteredPool();
  state.configModal.numQuestions = Math.min(10, Math.max(1, pool.length));
  state.configModal.mode = (exam.cbtEnabled && fullExam) ? 'cbt' : 'practice';
  renderModalsOnly();
}

async function launchConfiguredAssessment() {
  if (launchInProgress) return;
  launchInProgress = true;
  updateConfigModalInPlace();

  try {
    const exam = getExamById(state.selectedExamId);
    const pool = getFilteredPool();
    if (pool.length === 0) {
      showToast(t('noMatchDiff'), 'warn');
      return;
    }

    const mode = (state.configModal.mode === 'cbt' && exam.cbtEnabled) ? 'cbt' : 'practice';
    const count = Math.min(pool.length, Math.max(1, Number(state.configModal.numQuestions) || 1));
    const title = state.isFullExamScope
      ? `${exam.name} — Full Syllabus Mock`
      : `${exam.name} • ${state.selectedSubjectName}`;

    let selected = [];
    let allocatedSec = 0;
    let serverAttemptId = null;

    if (mode === 'cbt' && isSupabaseConfigured) {
      if (!state.auth.user) {
        state.configModal.open = false;
        state.authModal.open = true;
        state.authModal.tab = 'signin';
        state.authModal.infoMsg = 'Sign in to launch Official NTA CBT Mode with server-side grading.';
        state.authModal.errorMsg = '';
        renderModalsOnly();
        return;
      }

      try {
        const res = await invokeStartCbtSession({
          examId: exam.id,
          subjectName: state.isFullExamScope ? null : state.selectedSubjectName,
          chapters: state.isFullExamScope ? [] : state.selectedChapters,
          difficulty: DIFF_KEYS[state.configModal.difficultyIdx],
          numQuestions: count,
          isFullExamScope: state.isFullExamScope,
          title
        });
        selected = res.questions || [];
        allocatedSec = res.allocatedSeconds;
        serverAttemptId = res.attemptId;
        if (state.auth.profile && typeof res.cbtSessionsUsed === 'number') {
          state.auth.profile.cbt_sessions_used = res.cbtSessionsUsed;
        }
      } catch (err) {
        if (String(err.message || '').includes('quota')) {
          state.configModal.open = false;
          state.proGateModalOpen = true;
          renderModalsOnly();
        } else {
          showToast(err.message || 'Unable to start CBT session.', 'danger');
        }
        return;
      }
    } else {
      if (mode === 'cbt' && !state.cbtProUnlocked && state.cbtUsesCount >= MAX_FREE_CBT_ATTEMPTS) {
        state.configModal.open = false;
        state.proGateModalOpen = true;
        renderModalsOnly();
        return;
      }

      if (mode === 'cbt' && !state.cbtProUnlocked && isDevOfflineMode) {
        state.cbtUsesCount += 1;
        localStorage.setItem(STORAGE_KEYS.cbtUses, String(state.cbtUsesCount));
      }

      if (state.isFullExamScope) {
        const activeSubjects = exam.subjects.filter(s => pool.some(q => q.subject === s.name));
        const perSub = Math.floor(count / Math.max(1, activeSubjects.length));
        let remainder = count % Math.max(1, activeSubjects.length);

        activeSubjects.forEach(s => {
          const subPool = pool.filter(q => q.subject === s.name);
          for (let i = subPool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [subPool[i], subPool[j]] = [subPool[j], subPool[i]];
          }
          const take = perSub + (remainder > 0 ? 1 : 0);
          if (remainder > 0) remainder--;
          selected.push(...subPool.slice(0, take));
        });

        if (selected.length < count) {
          const pickedIds = new Set(selected.map(q => q.id));
          const leftover = pool.filter(q => !pickedIds.has(q.id));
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

      allocatedSec = selected.reduce((sum, q) => sum + (Number(q.expectedTimeSec) || 60), 0);
    }

    const sections = [];
    selected.forEach((q, idx) => {
      let sec = sections.find(s => s.name === q.subject);
      if (!sec) {
        sec = { name: q.subject, startIdx: idx, indices: [] };
        sections.push(sec);
      }
      sec.indices.push(idx);
    });

    const statuses = selected.map((_, idx) => (idx === 0 ? 'not_answered' : 'not_visited'));

    state.configModal.open = false;
    state.view = 'exam';
    state.session = {
      exam,
      mode,
      title,
      serverAttemptId,
      serverGradedResult: null,
      startedAtIso: new Date().toISOString(),
      questions: selected,
      sections,
      currentIdx: 0,
      allocatedSeconds: allocatedSec,
      remainingSeconds: allocatedSec,
      finished: false,

      practiceAnswers: {},
      practiceHintOpen: {},

      cbtCommitted: {},
      cbtStatuses: statuses,
      cbtTempSelection: null,
      tabViolations: 0,
      violationLogs: [],
      lastViolationAt: 0,
      securityWarningOpen: false,
      securityWarningReason: '',
      showSubmitModal: false,
      mobilePaletteOpen: false
    };

    if (mode === 'cbt') requestCbtFullscreen();
    startTimer();
    render();
  } finally {
    launchInProgress = false;
  }
}

function selectPracticeOption(optIdx) {
  const s = state.session;
  if (!s || s.mode !== 'practice') return;
  const q = s.questions[s.currentIdx];
  if (s.practiceAnswers[q.id] !== undefined) return;
  s.practiceAnswers[q.id] = optIdx;
  render();
}

function openAskDoubtForQuestion(q, userOptIdx = undefined) {
  const letters = ['A', 'B', 'C', 'D'];
  const optsBlock = (q.options || []).map((o, i) => `${letters[i]}. ${o}`).join('\n');
  const userStr = typeof userOptIdx === 'number' && q.options[userOptIdx]
    ? `\nMy Selected Option: (${letters[userOptIdx]}) ${q.options[userOptIdx]}`
    : '';
  const prompt = [
    `Exam: ${q.exam} (${q.syllabusVersion})`,
    `Subject: ${q.subject} | Chapter: ${q.chapter}`,
    `Question: ${q.question}`,
    optsBlock ? `Options:\n${optsBlock}` : `Expected Numerical Answer: ${q.numericalAnswer}`,
    userStr,
    `\nPlease explain the underlying concept step-by-step and why the correct answer holds.`
  ].filter(Boolean).join('\n');

  state.doubtModal.promptText = prompt;
  state.doubtModal.open = true;
  copyToClipboardSafe(prompt);
  showToast('Question copied to clipboard.', 'success');
  renderModalsOnly();
}

function cbtLoadQuestion(idx) {
  const s = state.session;
  if (!s || idx < 0 || idx >= s.questions.length) return;
  s.currentIdx = idx;
  const q = s.questions[idx];
  if (s.cbtStatuses[idx] === 'not_visited') {
    s.cbtStatuses[idx] = 'not_answered';
  }
  s.cbtTempSelection = s.cbtCommitted[q.id] !== undefined ? s.cbtCommitted[q.id] : null;
  s.mobilePaletteOpen = false;
  render();
}

function cbtJump(idx) {
  cbtLoadQuestion(idx);
}

function cbtAdvanceOrStay() {
  const s = state.session;
  if (s.currentIdx < s.questions.length - 1) {
    cbtLoadQuestion(s.currentIdx + 1);
  } else {
    render();
  }
}


function cbtSaveNext() {
  const s = state.session;
  const q = s.questions[s.currentIdx];
  if (!cbtHasSelection(s.cbtTempSelection)) {
    showToast('Select an option or enter a value first.', 'warn');
    return;
  }
  s.cbtCommitted[q.id] = s.cbtTempSelection;
  s.cbtStatuses[s.currentIdx] = 'answered';
  cbtAdvanceOrStay();
}

function cbtSaveMark() {
  const s = state.session;
  const q = s.questions[s.currentIdx];
  if (!cbtHasSelection(s.cbtTempSelection)) {
    showToast('Select an option or enter a value before saving.', 'warn');
    return;
  }
  s.cbtCommitted[q.id] = s.cbtTempSelection;
  s.cbtStatuses[s.currentIdx] = 'answered_marked';
  cbtAdvanceOrStay();
}

function cbtMarkNext() {
  const s = state.session;
  const q = s.questions[s.currentIdx];
  delete s.cbtCommitted[q.id];
  s.cbtTempSelection = null;
  s.cbtStatuses[s.currentIdx] = 'marked';
  cbtAdvanceOrStay();
}

function cbtClear() {
  const s = state.session;
  const q = s.questions[s.currentIdx];
  delete s.cbtCommitted[q.id];
  s.cbtTempSelection = null;
  s.cbtStatuses[s.currentIdx] = 'not_answered';
  render();
}

/* --------------------------------------------------------------------------
   4. DELEGATED EVENT BUS (ZERO INLINE HANDLERS)
   -------------------------------------------------------------------------- */
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  switch (action) {
    case 'toggle-theme':
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEYS.theme, state.theme);
      if (state.auth.user && isSupabaseConfigured) {
        updateUserProfilePrefs(state.auth.user.id, { theme: state.theme });
      }
      render();
      break;

    case 'set-language':
      state.lang = target.dataset.lang;
      localStorage.setItem(STORAGE_KEYS.lang, state.lang);
      if (state.auth.user && isSupabaseConfigured) {
        updateUserProfilePrefs(state.auth.user.id, { preferred_language: state.lang });
      }
      render();
      break;

    case 'go-hub':
      stopTimer();
      exitCbtFullscreen();
      state.view = 'hub';
      render();
      break;

    case 'exit-to-hub':
      stopTimer();
      exitCbtFullscreen();
      state.session = null;
      state.view = 'hub';
      render();
      break;

    case 'switch-category': {
      state.categoryTab = target.dataset.category;
      const firstExam = EXAM_CATALOG[state.categoryTab][0];
      state.selectedExamId = firstExam.id;
      state.selectedSubjectName = firstExam.subjects[0].name;
      state.selectedChapters = [];
      state.chaptersClearedManually = false;
      render();
      break;
    }

    case 'select-exam': {
      const ex = getExamById(target.dataset.examId);
      state.selectedExamId = ex.id;
      state.selectedSubjectName = ex.subjects[0].name;
      state.selectedChapters = [];
      state.chaptersClearedManually = false;
      render();
      break;
    }

    case 'select-subject':
      state.selectedSubjectName = target.dataset.subject;
      state.selectedChapters = [];
      state.chaptersClearedManually = false;
      render();
      break;

    case 'toggle-chapter':
      toggleChapterInPlace(target.dataset.chapter, target);
      break;

    case 'select-all-chapters': {
      const chs = getChaptersForSubject(state.selectedExamId, state.selectedSubjectName);
      state.selectedChapters = chs.filter(c => c.count > 0).map(c => c.name);
      state.chaptersClearedManually = false;
      render();
      break;
    }

    case 'clear-all-chapters':
      state.selectedChapters = [];
      state.chaptersClearedManually = true;
      render();
      break;

    case 'launch-full-subject': {
      const chs = getChaptersForSubject(state.selectedExamId, state.selectedSubjectName);
      const available = chs.filter(c => c.count > 0).map(c => c.name);
      if (available.length === 0) return;
      state.selectedChapters = available;
      state.chaptersClearedManually = false;
      openConfigurator(false);
      break;
    }

    case 'open-configurator':
      openConfigurator(target.dataset.fullExam === 'true');
      break;

    case 'close-configurator':
      state.configModal.open = false;
      renderModalsOnly();
      break;

    case 'reset-config-diff': {
      state.configModal.difficultyIdx = 0;
      const pool = getFilteredPool();
      state.configModal.numQuestions = Math.min(10, Math.max(1, pool.length));
      const rangeEl = document.getElementById('configDiffRange');
      if (rangeEl) snapConfigSlider(rangeEl, 0);
      updateConfigModalInPlace();
      break;
    }

    case 'set-config-num-preset': {
      const maxQ = getFilteredPool().length;
      state.configModal.numQuestions = Math.min(maxQ, Math.max(1, Number(target.dataset.num) || 1));
      updateConfigModalInPlace();
      break;
    }

    case 'set-config-mode':
      state.configModal.mode = target.dataset.mode;
      updateConfigModalInPlace();
      break;

    case 'launch-assessment':
      launchConfiguredAssessment();
      break;

    case 'close-pro-gate':
      state.proGateModalOpen = false;
      renderModalsOnly();
      break;

    case 'reset-cbt-quota':
      state.cbtUsesCount = 0;
      localStorage.setItem(STORAGE_KEYS.cbtUses, '0');
      state.proGateModalOpen = false;
      showToast('Official CBT sessions reset to 15.', 'success');
      renderModalsOnly();
      break;

    case 'unlock-cbt-demo':
      state.cbtProUnlocked = true;
      localStorage.setItem(STORAGE_KEYS.cbtPro, 'true');
      state.proGateModalOpen = false;
      showToast('Unlimited Official CBT access unlocked.', 'success');
      renderModalsOnly();
      break;

    case 'select-practice-option':
      selectPracticeOption(Number(target.dataset.optionIdx));
      break;

    case 'toggle-practice-hint': {
      const qId = target.dataset.questionId;
      state.session.practiceHintOpen[qId] = !state.session.practiceHintOpen[qId];
      render();
      break;
    }

    case 'ask-doubt-current': {
      const s = state.session;
      const q = s.questions[s.currentIdx];
      openAskDoubtForQuestion(q, s.practiceAnswers[q.id]);
      break;
    }

    case 'ask-doubt-index': {
      const s = state.session;
      const idx = Number(target.dataset.idx);
      const q = s.questions[idx];
      const userVal = s.mode === 'practice' ? s.practiceAnswers[q.id] : s.cbtCommitted[q.id];
      openAskDoubtForQuestion(q, typeof userVal === 'number' ? userVal : undefined);
      break;
    }

    case 'close-doubt-modal':
      state.doubtModal.open = false;
      renderModalsOnly();
      break;

    case 'copy-doubt-again':
      copyToClipboardSafe(state.doubtModal.promptText);
      showToast('Copied to clipboard.', 'success');
      break;

    case 'next-practice':
      if (state.session && state.session.currentIdx < state.session.questions.length - 1) {
        state.session.currentIdx++;
        render();
      }
      break;

    case 'prev-practice':
      if (state.session && state.session.currentIdx > 0) {
        state.session.currentIdx--;
        render();
      }
      break;

    case 'finish-assessment':
      finishAssessment(false);
      break;

    case 'cbt-radio-select':
      updateCbtRadioUI(Number(target.dataset.optionIdx));
      break;

    case 'cbt-keypad':
      updateCbtKeypadUI(target.dataset.key);
      break;

    case 'cbt-jump':
      cbtJump(Number(target.dataset.idx));
      break;

    case 'cbt-save-next':
      cbtSaveNext();
      break;

    case 'cbt-clear':
      cbtClear();
      break;

    case 'cbt-save-mark':
      cbtSaveMark();
      break;

    case 'cbt-mark-next':
      cbtMarkNext();
      break;

    case 'toggle-cbt-palette':
      state.session.mobilePaletteOpen = !state.session.mobilePaletteOpen;
      render();
      break;

    case 'open-cbt-submit':
      state.session.showSubmitModal = true;
      renderModalsOnly();
      break;

    case 'close-cbt-submit':
      state.session.showSubmitModal = false;
      renderModalsOnly();
      break;

    case 'ack-cbt-warning':
      state.session.securityWarningOpen = false;
      requestCbtFullscreen();
      renderModalsOnly();
      break;

    case 'set-analytics-filter':
      state.analyticsFilter = target.dataset.filter;
      render();
      break;

    case 'open-db-modal':
      state.dbModal.open = true;
      state.dbModal.errorMsg = '';
      renderModalsOnly();
      break;

    case 'close-db-modal':
      state.dbModal.open = false;
      renderModalsOnly();
      break;

    case 'copy-schema': {
      const ok = copyToClipboardSafe(SCHEMA_TEMPLATE);
      showToast(ok ? 'JSON schema copied.' : 'Click "Load Sample" to inspect schema.', ok ? 'success' : 'warn');
      break;
    }

    case 'load-sample-schema':
      state.dbModal.inputText = SCHEMA_TEMPLATE;
      state.dbModal.errorMsg = '';
      renderModalsOnly();
      break;

    case 'export-json':
      exportFullJson();
      break;

    case 'clear-custom-db':
      state.customQuestions = [];
      localStorage.removeItem(STORAGE_KEYS.customDb);
      showToast('Custom questions cleared.', 'info');
      render();
      break;

    case 'submit-db-import': {
      const ta = document.getElementById('dbJsonTextarea');
      const ok = validateAndImportQuestions(ta ? ta.value : state.dbModal.inputText);
      if (ok) render();
      else renderModalsOnly();
      break;
    }

    case 'open-legal':
      state.legalModal.open = true;
      state.legalModal.tab = target.dataset.tab || 'copyright';
      renderModalsOnly();
      break;

    case 'set-legal-tab':
      state.legalModal.tab = target.dataset.tab || 'copyright';
      renderModalsOnly();
      break;

    case 'close-legal':
      state.legalModal.open = false;
      renderModalsOnly();
      break;

    // Auth & Profile Dashboard
    case 'open-auth-modal':
      state.authModal.open = true;
      state.authModal.errorMsg = '';
      state.authModal.infoMsg = '';
      renderModalsOnly();
      break;

    case 'close-auth-modal':
      state.authModal.open = false;
      state.authModal.password = '';
      renderModalsOnly();
      break;

    case 'set-auth-tab':
      state.authModal.tab = target.dataset.tab || 'signin';
      state.authModal.errorMsg = '';
      state.authModal.infoMsg = '';
      renderModalsOnly();
      break;

    case 'auth-guest':
      state.auth.isGuest = true;
      state.authModal.open = false;
      showToast('Continuing in Guest Practice Mode (local only).', 'info');
      render();
      break;

    case 'auth-google':
      state.authModal.busy = true;
      state.authModal.errorMsg = '';
      renderModalsOnly();
      signInWithGoogle().catch(err => {
        state.authModal.busy = false;
        state.authModal.errorMsg = err.message || 'Google sign-in failed.';
        renderModalsOnly();
      });
      break;

    case 'auth-submit-email': {
      const { tab, email, password, fullName } = state.authModal;
      if (!email || (!password && tab !== 'reset')) {
        state.authModal.errorMsg = 'Please fill in all required fields.';
        renderModalsOnly();
        break;
      }
      state.authModal.busy = true;
      state.authModal.errorMsg = '';
      state.authModal.infoMsg = '';
      renderModalsOnly();

      (async () => {
        try {
          if (tab === 'signin') {
            await signInWithEmail(email.trim(), password);
            state.authModal.open = false;
            showToast('Signed in successfully.', 'success');
          } else if (tab === 'signup') {
            const res = await signUpWithEmail(email.trim(), password, fullName.trim());
            if (res.session) {
              state.authModal.open = false;
              showToast('Account created & signed in.', 'success');
            } else {
              state.authModal.infoMsg = 'Check your email to confirm your account.';
            }
          } else if (tab === 'reset') {
            await sendPasswordReset(email.trim());
            state.authModal.infoMsg = 'Password reset link sent to your email.';
          }
        } catch (err) {
          state.authModal.errorMsg = err.message || 'Authentication failed.';
        } finally {
          state.authModal.busy = false;
          render();
        }
      })();
      break;
    }

    case 'open-profile':
      state.profileDrawerOpen = true;
      state.deleteConfirmOpen = false;
      renderModalsOnly();
      if (state.auth.user) {
        fetchUserAttempts(state.auth.user.id).then(atts => {
          state.auth.attempts = atts;
          renderModalsOnly();
        });
      }
      break;

    case 'close-profile':
      state.profileDrawerOpen = false;
      state.deleteConfirmOpen = false;
      renderModalsOnly();
      break;

    case 'auth-signout':
      signOutUser().then(() => {
        state.auth.user = null;
        state.auth.profile = null;
        state.auth.attempts = [];
        state.profileDrawerOpen = false;
        showToast('Signed out.', 'info');
        render();
      }).catch(err => showToast(err.message, 'danger'));
      break;

    case 'open-delete-confirm':
      state.deleteConfirmOpen = true;
      renderModalsOnly();
      break;

    case 'cancel-delete-confirm':
      state.deleteConfirmOpen = false;
      renderModalsOnly();
      break;

    case 'confirm-delete-account':
      invokeDeleteAccount()
        .then(async () => {
          await signOutUser();
          state.auth.user = null;
          state.auth.profile = null;
          state.auth.attempts = [];
          state.profileDrawerOpen = false;
          state.deleteConfirmOpen = false;
          showToast('Account permanently deleted.', 'info');
          render();
        })
        .catch(err => showToast(err.message || 'Failed to delete account.', 'danger'));
      break;
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el.dataset || !el.dataset.inputAction) return;
  if (el.dataset.inputAction === 'set-config-diff') {
    if (sliderSnapRaf) {
      cancelAnimationFrame(sliderSnapRaf);
      sliderSnapRaf = null;
    }
    const raw = parseFloat(el.value);
    el.style.setProperty('--slider-pct', `${(raw / 3) * 100}%`);
    const nearest = Math.min(3, Math.max(0, Math.round(raw)));
    if (nearest !== state.configModal.difficultyIdx) {
      state.configModal.difficultyIdx = nearest;
      const pool = getFilteredPool();
      state.configModal.numQuestions = Math.min(10, Math.max(1, pool.length));
      updateConfigModalInPlace();
    }
  } else if (el.dataset.inputAction === 'update-db-textarea') {
    state.dbModal.inputText = el.value;
  } else if (el.dataset.inputAction === 'auth-email') {
    state.authModal.email = el.value;
  } else if (el.dataset.inputAction === 'auth-password') {
    state.authModal.password = el.value;
  } else if (el.dataset.inputAction === 'auth-fullname') {
    state.authModal.fullName = el.value;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (!el.dataset || !el.dataset.changeAction) return;
  if (el.dataset.changeAction === 'set-config-num') {
    const maxQ = getFilteredPool().length;
    state.configModal.numQuestions = Math.min(maxQ, Math.max(1, Number(el.value) || 1));
    updateConfigModalInPlace();
  } else if (el.dataset.changeAction === 'snap-config-diff') {
    snapConfigSlider(el);
  }
});

document.addEventListener('keydown', (e) => {
  // Smooth step navigation when keyboard arrows are used on the continuous difficulty slider
  if (document.activeElement?.id === 'configDiffRange') {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      snapConfigSlider(document.activeElement, state.configModal.difficultyIdx + 1);
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      snapConfigSlider(document.activeElement, state.configModal.difficultyIdx - 1);
      return;
    }
  }

  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

  if (e.key === 'Escape') {
    if (
      state.configModal.open ||
      state.dbModal.open ||
      state.doubtModal.open ||
      state.proGateModalOpen ||
      state.legalModal.open ||
      state.authModal.open ||
      state.profileDrawerOpen
    ) {
      state.configModal.open = false;
      state.dbModal.open = false;
      state.doubtModal.open = false;
      state.proGateModalOpen = false;
      state.legalModal.open = false;
      state.authModal.open = false;
      state.authModal.password = '';
      state.profileDrawerOpen = false;
      state.deleteConfirmOpen = false;
      renderModalsOnly();
    }
    return;
  }

  if (state.view === 'exam' && state.session && state.session.mode === 'practice' && !state.doubtModal.open) {
    const key = e.key.toLowerCase();
    const idxMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
    if (idxMap[key] !== undefined) {
      selectPracticeOption(idxMap[key]);
    } else if (key === 'h') {
      const q = state.session.questions[state.session.currentIdx];
      state.session.practiceHintOpen[q.id] = !state.session.practiceHintOpen[q.id];
      render();
    } else if (e.key === 'ArrowRight' && state.session.currentIdx < state.session.questions.length - 1) {
      state.session.currentIdx++;
      render();
    } else if (e.key === 'ArrowLeft' && state.session.currentIdx > 0) {
      state.session.currentIdx--;
      render();
    }
  }
});

bindProctoringListeners({
  onViolationModal: () => renderModalsOnly(),
  onAutoSubmit: () => finishAssessment(true)
});

async function hydrateSupabaseSession(user) {
  state.auth.user = user || null;
  if (user) {
    state.auth.isGuest = false;
    const [profile, attempts] = await Promise.all([
      fetchUserProfile(user.id),
      fetchUserAttempts(user.id)
    ]);
    state.auth.profile = profile;
    state.auth.attempts = attempts;
    if (profile?.preferred_language) {
      state.lang = profile.preferred_language;
      localStorage.setItem(STORAGE_KEYS.lang, state.lang);
    }
    if (profile?.theme) {
      state.theme = profile.theme;
      localStorage.setItem(STORAGE_KEYS.theme, state.theme);
    }
  } else {
    state.auth.profile = null;
    state.auth.attempts = [];
  }
  state.auth.initialized = true;
  render();
}

if (isSupabaseConfigured && supabase) {
  supabase.auth.getSession().then(({ data }) => {
    hydrateSupabaseSession(data?.session?.user || null);
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    hydrateSupabaseSession(session?.user || null);
  });
} else {
  state.auth.initialized = true;
  render();
}
