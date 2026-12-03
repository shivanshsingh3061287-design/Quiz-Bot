/* ============================================================================
   QUIZ BOT — VIEW RENDERERS (ZERO INLINE ONCLICK, PURE DATA-ACTION DELEGATION)
   ============================================================================ */
import {
  MAX_FREE_CBT_ATTEMPTS,
  MAX_CBT_VIOLATIONS,
  ICONS,
  EXAM_CATALOG
} from './config.js';

import {
  state,
  getAllQuestions,
  t,
  escapeHtml,
  formatClock,
  formatDurationHuman,
  getAllExams,
  getExamById,
  getExamQuestionCount,
  getSubjectQuestionCount,
  getChaptersForSubject,
  getRemainingFreeCbtCount,
  getFilteredPool,
  estimateFairDuration,
  computeAnalytics
} from './state.js';

import {
  categoryEmblem,
  examEmblem,
  emptyStateIllustration,
  performanceBadge
} from './svg.js';

import {
  isSupabaseConfigured,
  isDevOfflineMode
} from './supabase.js';

/* --------------------------------------------------------------------------
   1. SHARED CONTROLS (THEME TOGGLE, LANGUAGE PILL, NAVBAR, FOOTER)
   -------------------------------------------------------------------------- */
function renderThemeToggleBtn() {
  const isDark = state.theme === 'dark';
  return `
    <button type="button" data-action="toggle-theme" title="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}"
      aria-label="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}"
      class="p-2 rounded-full border transition-colors cursor-pointer ${isDark ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-slate-200' : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'}">
      ${isDark ? ICONS.sun : ICONS.moon}
    </button>
  `;
}

function renderLanguagePill() {
  const isDark = state.theme === 'dark';
  const langs = [
    { id: 'en', label: 'EN' },
    { id: 'hi', label: 'हिंदी' },
    { id: 'hinglish', label: 'Hinglish' }
  ];
  return `
    <div role="group" aria-label="Interface language" class="inline-flex items-center p-0.5 rounded-full border ${isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-slate-100/90 border-slate-200'}">
      ${langs.map(l => {
        const active = state.lang === l.id;
        return `
          <button type="button" data-action="set-language" data-lang="${l.id}" aria-pressed="${active}"
            class="px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${active ? (isDark ? 'bg-slate-800 text-white shadow-xs' : 'bg-white text-slate-900 shadow-xs') : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')}">
            ${l.label}
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function renderMinimalNavbar() {
  const isDark = state.theme === 'dark';
  const total = getAllQuestions().length;

  return `
    <header class="sticky top-0 z-30 backdrop-blur-xl border-b ${isDark ? 'bg-[#070B14]/75 border-white/[0.07]' : 'bg-white/80 border-slate-200/80'}">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button type="button" data-action="go-hub" aria-label="Quiz Bot Home" class="flex items-center gap-2.5 text-left cursor-pointer rounded-lg">
          <div class="navbar-logo-shell">
            <iframe src="/c80-logo.html" title="Quiz Bot" loading="eager" style="width:100%;height:100%;border:0;background:transparent;pointer-events:none;"></iframe>
          </div>
          <span class="font-display text-lg font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}">Quiz Bot</span>
        </button>

        <div class="flex items-center gap-2">
          <button type="button" data-action="open-db-modal" aria-label="${escapeHtml(t('navDb'))} (${total} questions)"
            class="px-3 py-1.5 rounded-full border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${isDark ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}">
            <span class="${isDark ? 'text-indigo-400' : 'text-indigo-600'}">${ICONS.database}</span>
            <span class="hidden sm:inline">${escapeHtml(t('navDb'))}</span>
            <span class="font-mono text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}">${total}</span>
          </button>

          <button type="button" data-action="open-legal" data-tab="shortcuts" title="Keyboard Shortcuts" aria-label="Keyboard Shortcuts Guide"
            class="hidden md:inline-flex p-2 rounded-full border transition-colors cursor-pointer ${isDark ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-slate-200' : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'}">
            ${ICONS.keyboard}
          </button>

          ${renderThemeToggleBtn()}
          ${renderLanguagePill()}

          ${isSupabaseConfigured ? (state.auth.user ? `
            <button type="button" data-action="open-profile" aria-label="Open Account Dashboard"
              class="pl-2 pr-3 py-1 rounded-full border text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${isDark ? 'bg-indigo-500/15 hover:bg-indigo-500/25 border-indigo-400/30 text-white' : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-900'}">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white ${isDark ? 'bg-indigo-500' : 'bg-indigo-600'}">
                ${escapeHtml((state.auth.profile?.full_name || state.auth.user.email || 'U')[0].toUpperCase())}
              </span>
              <span class="hidden md:inline max-w-[100px] truncate">${escapeHtml(state.auth.profile?.full_name || state.auth.user.email?.split('@')[0] || 'Account')}</span>
            </button>
          ` : `
            <button type="button" data-action="open-auth-modal"
              class="px-3.5 py-1.5 rounded-full btn-primary text-xs font-semibold cursor-pointer">
              Sign In
            </button>
          `) : ''}
        </div>
      </div>
    </header>
  `;
}

function renderGlobalFooter() {
  const isDark = state.theme === 'dark';
  const linkCls = `text-xs transition-colors cursor-pointer ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`;

  return `
    <footer class="border-t mt-auto ${isDark ? 'border-white/[0.07] bg-[#070B14]/60' : 'border-slate-200/80 bg-white/60'} backdrop-blur-md">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}">
            ${escapeHtml(t('footerCopyright'))}
          </div>
          <div class="text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-500'}">
            ${escapeHtml(t('footerDisclaimer'))}
          </div>
        </div>

        <nav aria-label="Legal and help links" class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" data-action="open-legal" data-tab="copyright" class="${linkCls}">Copyright</button>
          <button type="button" data-action="open-legal" data-tab="terms" class="${linkCls}">Terms &amp; Disclaimer</button>
          <button type="button" data-action="open-legal" data-tab="privacy" class="${linkCls}">Privacy Policy</button>
          <button type="button" data-action="open-legal" data-tab="shortcuts" class="${linkCls}">Shortcuts</button>
        </nav>
      </div>
    </footer>
  `;
}

/* --------------------------------------------------------------------------
   2. ONBOARDING VIEW
   -------------------------------------------------------------------------- */
export function renderOnboarding() {
  const isDark = state.theme === 'dark';
  const langCards = [
    { id: 'en', glyph: 'Aa', title: 'English', sub: 'Standard CBSE, NTA & UPSC' },
    { id: 'hi', glyph: 'अ', title: 'हिन्दी', sub: 'सरल एवं स्पष्ट हिंदी माध्यम' },
    { id: 'hinglish', glyph: 'Hi', title: 'Hinglish', sub: 'Hindi + English study flow' }
  ];

  return `
    <div class="flex-1 flex flex-col justify-between view-enter">
      <div class="max-w-2xl w-full mx-auto px-4 pt-6 sm:pt-10 flex justify-end">
        ${renderThemeToggleBtn()}
      </div>

      <main class="max-w-2xl w-full mx-auto px-4 py-6 my-auto">
        <div class="surface-panel rounded-3xl p-7 sm:p-12">
          <div class="flex flex-col items-center text-center mb-9">
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-5 ${isDark ? 'bg-indigo-500' : 'bg-indigo-600'}">
              ${ICONS.logo}
            </div>
            <h1 class="font-display text-2xl sm:text-4xl font-bold mb-2.5 ${isDark ? 'text-white' : 'text-slate-900'}">
              ${escapeHtml(t('onboardingTitle'))}
            </h1>
            <p class="text-sm max-w-md ${isDark ? 'text-slate-400' : 'text-slate-500'}">
              ${escapeHtml(t('onboardingSub'))}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-9">
            ${langCards.map(c => {
              const active = state.lang === c.id;
              return `
                <button type="button" data-action="set-language" data-lang="${c.id}" aria-pressed="${active}"
                  class="minimal-card rounded-2xl p-5 text-left cursor-pointer ${active ? 'is-selected' : ''}">
                  <div class="w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-base mb-4 ${active ? (isDark ? 'bg-indigo-500 text-white' : 'bg-indigo-600 text-white') : (isDark ? 'bg-white/[0.06] text-slate-200' : 'bg-slate-100 text-slate-800')}">
                    ${c.glyph}
                  </div>
                  <div class="font-display text-base font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}">${c.title}</div>
                  <div class="text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}">${c.sub}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="flex justify-center">
            <button type="button" data-action="go-hub"
              class="w-full sm:w-auto px-10 py-3.5 rounded-xl btn-primary font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
              <span>${escapeHtml(t('enterHub'))}</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </main>

      ${renderGlobalFooter()}
    </div>
  `;
}

/* --------------------------------------------------------------------------
   3. HUB VIEW (EXAM -> SUBJECT -> CHAPTER)
   -------------------------------------------------------------------------- */
export function renderHub() {
  const isDark = state.theme === 'dark';
  const exams = EXAM_CATALOG[state.categoryTab];
  const activeExam = getExamById(state.selectedExamId);
  const activeSubjectObj = activeExam.subjects.find(s => s.name === state.selectedSubjectName) || activeExam.subjects[0];
  state.selectedSubjectName = activeSubjectObj.name;

  const chapters = getChaptersForSubject(activeExam.id, activeSubjectObj.name);
  const availableSet = new Set(chapters.filter(c => c.count > 0).map(c => c.name));
  state.selectedChapters = state.selectedChapters.filter(c => availableSet.has(c));
  if (state.selectedChapters.length === 0 && availableSet.size > 0 && !state.chaptersClearedManually) {
    state.selectedChapters = Array.from(availableSet);
  }

  const selectedQsCount = chapters
    .filter(c => state.selectedChapters.includes(c.name))
    .reduce((sum, c) => sum + c.count, 0);
  const examTotal = getExamQuestionCount(activeExam.id);
  const subjectTotal = getSubjectQuestionCount(activeExam.id, activeSubjectObj.name);

  const examGridColsClass = exams.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4';

  return `
    ${renderMinimalNavbar()}

    <main class="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-16 flex-1 view-enter">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6 flex-1">
          <div class="max-w-xl">
            <h1 class="font-display text-3xl sm:text-5xl font-bold leading-[1.08] mb-3 ${isDark ? 'text-white' : 'text-slate-900'}">
              ${escapeHtml(t('heroTitle1'))}
              <span class="accent-gradient-text block sm:inline">${escapeHtml(t('heroTitle2'))}</span>
            </h1>
            <p class="text-sm sm:text-base leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}">
              ${escapeHtml(t('heroSub'))}
            </p>
          </div>
          <div class="hero-c80-shell mx-auto lg:mx-0">
            <iframe src="/c80-logo.html" title="Interactive C80 Fullerene" style="width:100%;height:100%;border:0;background:transparent;"></iframe>
          </div>
        </div>

        <div role="tablist" aria-label="Exam categories" class="inline-flex p-1 rounded-xl border self-start md:self-end shrink-0 ${isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-slate-200/70 border-slate-200'}">
          <button type="button" role="tab" aria-selected="${state.categoryTab === 'boards'}" data-action="switch-category" data-category="boards"
            class="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${state.categoryTab === 'boards' ? (isDark ? 'bg-slate-800 text-white shadow-xs' : 'bg-white text-slate-900 shadow-xs') : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')}">
            ${categoryEmblem('boards', isDark)}
            <span>${escapeHtml(t('tabBoards'))}</span>
          </button>
          <button type="button" role="tab" aria-selected="${state.categoryTab === 'competitive'}" data-action="switch-category" data-category="competitive"
            class="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${state.categoryTab === 'competitive' ? (isDark ? 'bg-slate-800 text-white shadow-xs' : 'bg-white text-slate-900 shadow-xs') : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')}">
            ${categoryEmblem('competitive', isDark)}
            <span>${escapeHtml(t('tabCompetitive'))}</span>
          </button>
        </div>
      </div>

      <!-- Exam Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 ${examGridColsClass} gap-3.5 mb-8">
        ${exams.map(ex => {
          const active = ex.id === activeExam.id;
          const qCount = getExamQuestionCount(ex.id);
          return `
            <button type="button" data-action="select-exam" data-exam-id="${escapeHtml(ex.id)}" aria-pressed="${active}"
              class="minimal-card rounded-2xl p-5 text-left flex flex-col justify-between cursor-pointer ${active ? 'is-selected' : ''}">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div class="flex items-center gap-2">
                    ${examEmblem(ex.id, isDark)}
                    <span class="font-mono text-[11px] font-medium ${ex.cbtEnabled ? (isDark ? 'text-sky-400' : 'text-indigo-600') : (isDark ? 'text-slate-400' : 'text-slate-500')}">
                      ${ex.cbtEnabled ? escapeHtml(t('cbtBadge')) : escapeHtml(t('penPaperBadge'))}
                    </span>
                  </div>
                  <span class="font-mono text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}">${qCount} ${escapeHtml(t('qsLabel'))}</span>
                </div>
                <div class="font-display text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(ex.name)}</div>
                <div class="text-xs mt-1 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(ex.subtitle)}</div>
              </div>
              <div class="mt-4 pt-3 border-t flex items-center justify-between font-mono text-[11px] ${isDark ? 'border-white/[0.07] text-slate-400' : 'border-slate-100 text-slate-500'}">
                <span>${escapeHtml(ex.marking.label)}</span>
                <span>${escapeHtml(ex.syllabusVersion)}</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <!-- 2-Column Workspace: Subjects (Left) + Chapters (Right) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-5 surface-panel rounded-3xl p-5 sm:p-6 flex flex-col gap-3.5">
          <div class="flex items-center justify-between mb-1">
            <h2 class="font-display text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}">
              ${escapeHtml(activeExam.name)} — ${escapeHtml(t('subjectsHeading'))}
            </h2>
          </div>

          <button type="button" data-action="open-configurator" data-full-exam="true" ${examTotal === 0 ? 'disabled' : ''}
            class="minimal-card rounded-2xl p-4 text-left group ${examTotal === 0 ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'} ${isDark ? 'border-indigo-500/30 bg-indigo-500/10' : 'border-indigo-200 bg-indigo-50/60'}">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 ${isDark ? 'bg-indigo-500' : 'bg-indigo-600'}">
                  ${ICONS.target}
                </div>
                <div>
                  <div class="text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('fullMockTitle'))}</div>
                  <div class="text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}">${escapeHtml(t('fullMockSub'))}</div>
                </div>
              </div>
              <span class="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0 ${isDark ? 'bg-white/10 text-white' : 'bg-white text-indigo-700 border border-indigo-200'}">
                ${examTotal} ${escapeHtml(t('qsLabel'))}
              </span>
            </div>
          </button>

          <div class="space-y-2">
            ${activeExam.subjects.map(sub => {
              const isSub = sub.name === activeSubjectObj.name;
              const subCount = getSubjectQuestionCount(activeExam.id, sub.name);
              return `
                <button type="button" data-action="select-subject" data-subject="${escapeHtml(sub.name)}" aria-pressed="${isSub}"
                  class="w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${isSub ? (isDark ? 'bg-white/[0.08] border-sky-400/50 text-white' : 'bg-white border-indigo-600 text-slate-900 shadow-xs') : (isDark ? 'bg-transparent border-white/[0.07] hover:border-white/[0.15] text-slate-300' : 'bg-slate-50/60 border-slate-200/80 hover:border-slate-300 text-slate-700')}">
                  <div class="flex items-center gap-3 min-w-0">
                    <span class="${isSub ? (isDark ? 'text-sky-400' : 'text-indigo-600') : (isDark ? 'text-slate-400' : 'text-slate-500')}">
                      ${ICONS[sub.icon] || ICONS.book}
                    </span>
                    <span class="text-sm font-medium truncate">${escapeHtml(sub.name)}</span>
                  </div>
                  <span class="font-mono text-xs shrink-0 ${isSub ? (isDark ? 'text-sky-400 font-semibold' : 'text-indigo-600 font-semibold') : (isDark ? 'text-slate-500' : 'text-slate-400')}">
                    ${subCount}
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="lg:col-span-7 surface-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div class="text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(activeSubjectObj.name)} • ${chapters.length} ${escapeHtml(t('chaptersSelected'))}</div>
                <h2 class="font-display text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('chaptersHeading'))}</h2>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" data-action="select-all-chapters" class="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${isDark ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}">
                  ${escapeHtml(t('selectAll'))}
                </button>
                <button type="button" data-action="clear-all-chapters" class="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${isDark ? 'bg-transparent hover:bg-white/[0.05] border-white/[0.08] text-slate-400 hover:text-white' : 'bg-transparent hover:bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-900'}">
                  ${escapeHtml(t('clearAll'))}
                </button>
              </div>
            </div>

            <button type="button" data-action="launch-full-subject" ${subjectTotal === 0 ? 'disabled' : ''}
              class="w-full mb-4 px-4 py-3 rounded-xl border flex items-center justify-between text-left transition-colors ${subjectTotal === 0 ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'} ${isDark ? 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.08]' : 'bg-slate-50/80 hover:bg-indigo-50/50 border-slate-200'}">
              <span class="text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('fullSubjectMix'))}</span>
              <span class="font-mono text-xs font-semibold ${isDark ? 'text-sky-400' : 'text-indigo-600'}">${subjectTotal} ${escapeHtml(t('qsLabel'))} →</span>
            </button>

            <!-- Chapter Grid (Targeted in-place toggle updates preserve scroll position) -->
            <div id="chapterGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto clean-scroll pr-1">
              ${chapters.map(ch => {
                const isComingSoon = ch.count === 0;
                const checked = !isComingSoon && state.selectedChapters.includes(ch.name);

                if (isComingSoon) {
                  return `
                    <button type="button" disabled aria-disabled="true" data-chapter="${escapeHtml(ch.name)}" data-count="0"
                      class="chapter-btn px-3.5 py-3 rounded-xl border text-left flex items-center justify-between gap-2.5 opacity-60 cursor-not-allowed ${isDark ? 'bg-white/[0.01] border-white/[0.05] text-slate-500' : 'bg-slate-50/60 border-slate-200/70 text-slate-400'}">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-4 h-4 rounded flex items-center justify-center shrink-0 border ${isDark ? 'border-slate-700 bg-white/[0.02]' : 'border-slate-200 bg-slate-100'}"></span>
                        <span class="text-xs sm:text-sm font-medium truncate">${escapeHtml(ch.name)}</span>
                      </div>
                      <span class="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${isDark ? 'bg-white/[0.05] text-slate-400 border border-white/[0.07]' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
                        ${escapeHtml(t('comingSoon'))}
                      </span>
                    </button>
                  `;
                }

                return `
                  <button type="button" data-action="toggle-chapter" data-chapter="${escapeHtml(ch.name)}" data-count="${ch.count}" aria-pressed="${checked}"
                    class="chapter-btn px-3.5 py-3 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${checked ? (isDark ? 'bg-indigo-500/15 border-sky-400/50 text-white' : 'bg-indigo-50/70 border-indigo-600 text-slate-900') : (isDark ? 'bg-transparent border-white/[0.07] hover:border-white/[0.15] text-slate-300' : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700')}">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="chapter-check w-4 h-4 rounded flex items-center justify-center shrink-0 border ${checked ? (isDark ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-indigo-600 border-indigo-600 text-white') : (isDark ? 'border-slate-600' : 'border-slate-300 bg-white')}">
                        ${checked ? ICONS.check : ''}
                      </span>
                      <span class="text-xs sm:text-sm font-medium truncate">${escapeHtml(ch.name)}</span>
                    </div>
                    <span class="font-mono text-xs shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}">${ch.count}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="mt-6 pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${isDark ? 'border-white/[0.07]' : 'border-slate-200'}">
            <div id="chapterSelectionSummary" class="font-mono text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}">
              <span class="font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">${state.selectedChapters.length}</span> ${escapeHtml(t('chaptersSelected'))} •
              <span class="font-semibold ${isDark ? 'text-sky-400' : 'text-indigo-600'}">${selectedQsCount}</span> ${escapeHtml(t('qsLabel'))}
            </div>
            <button id="configureTestBtn" type="button" data-action="open-configurator" data-full-exam="false" ${selectedQsCount === 0 ? 'disabled' : ''}
              class="px-6 py-3 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 ${selectedQsCount > 0 ? 'btn-primary cursor-pointer' : (isDark ? 'bg-white/[0.05] text-slate-500 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed')}">
              <span>${escapeHtml(t('configureTest'))}</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </div>
    </main>

    ${renderGlobalFooter()}
  `;
}

/* --------------------------------------------------------------------------
   4. REAL-TIME PRACTICE MODE
   -------------------------------------------------------------------------- */
export function renderPracticeMode() {
  const isDark = state.theme === 'dark';
  const s = state.session;
  const q = s.questions[s.currentIdx];
  const userAns = s.practiceAnswers[q.id];
  const isAnswered = userAns !== undefined;
  const hintOpen = !!s.practiceHintOpen[q.id];
  const letters = ['A', 'B', 'C', 'D'];
  const isLast = s.currentIdx === s.questions.length - 1;

  let liveCorrect = 0;
  let liveAttempted = 0;
  let liveScore = 0;
  s.questions.forEach(item => {
    if (s.practiceAnswers[item.id] !== undefined) {
      liveAttempted++;
      if (s.practiceAnswers[item.id] === item.correctIndex) {
        liveCorrect++;
        liveScore += s.exam.marking.correct;
      } else {
        liveScore += s.exam.marking.wrong;
      }
    }
  });
  const liveAcc = liveAttempted > 0 ? Math.round((liveCorrect / liveAttempted) * 100) : 0;
  const progressScale = (s.currentIdx + 1) / s.questions.length;

  return `
    <div class="min-h-screen flex flex-col view-enter ${isDark ? 'bg-[#070B14] text-slate-100' : 'bg-slate-50 text-slate-900'}">
      <header class="border-b px-4 sm:px-6 py-3 ${isDark ? 'bg-[#0B1120] border-white/[0.08]' : 'bg-white border-slate-200'}">
        <div class="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <button type="button" data-action="exit-to-hub" class="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${isDark ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-slate-200' : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'}">
              ← ${escapeHtml(t('exit'))}
            </button>
            <div>
              <div class="text-sm font-semibold leading-tight ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(s.title)}</div>
              <div class="text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}">Q${s.currentIdx + 1} / ${s.questions.length} • ${escapeHtml(q.chapter)}</div>
            </div>
          </div>

          <div class="flex items-center gap-2 font-mono text-xs">
            <div class="px-3 py-1.5 rounded-lg border ${isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}">
              <span class="${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(t('score'))}:</span>
              <span class="font-semibold ml-1 ${isDark ? 'text-sky-400' : 'text-indigo-600'}">${Math.round(liveScore * 100) / 100}</span>
            </div>
            <div class="px-3 py-1.5 rounded-lg border hidden sm:block ${isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}">
              <span class="${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(t('accuracy'))}:</span>
              <span class="font-semibold ml-1 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}">${liveAcc}%</span>
            </div>
            <div class="px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${isDark ? 'bg-indigo-500/15 border-indigo-400/30 text-indigo-200' : 'bg-indigo-50 border-indigo-200 text-indigo-700'}">
              ${ICONS.clock}
              <span id="liveClock" class="font-semibold">${formatClock(s.remainingSeconds)}</span>
            </div>
          </div>
        </div>
      </header>

      <div class="w-full h-1 overflow-hidden ${isDark ? 'bg-white/[0.06]' : 'bg-slate-200'}">
        <div class="h-full w-full bar-progress ${isDark ? 'bg-indigo-500' : 'bg-indigo-600'}" style="transform:scaleX(${progressScale})"></div>
      </div>

      <main class="max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        <div class="border rounded-3xl p-6 sm:p-8 ${isDark ? 'bg-[#0D1426] border-white/[0.08]' : 'bg-white border-slate-200 shadow-sm'}">
          <div class="flex items-center justify-between gap-2 text-xs font-mono mb-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}">
            <span>${escapeHtml(q.difficulty)} • ${escapeHtml(q.source)}</span>
            <span>${q.expectedTimeSec}s</span>
          </div>

          <div class="math-content text-base sm:text-lg font-medium leading-relaxed whitespace-pre-line mb-6 ${isDark ? 'text-white' : 'text-slate-900'}">
            ${escapeHtml(q.question)}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-action="toggle-practice-hint" data-question-id="${escapeHtml(q.id)}" aria-expanded="${hintOpen}"
                class="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${isDark ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.09] text-slate-200' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'}">
                ${ICONS.bulb}
                <span>${hintOpen ? escapeHtml(t('hideHint')) : escapeHtml(t('showHint'))}</span>
              </button>

              <button type="button" data-action="ask-doubt-current"
                class="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${isDark ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.09] text-sky-300' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-indigo-600'}">
                ${ICONS.sparkle}
                <span>${escapeHtml(t('askDoubt'))}</span>
              </button>
            </div>
            <span class="hidden sm:inline font-mono text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-400'}">Keys: 1–4 Answer • H Hint • ←/→ Nav</span>
          </div>

          ${hintOpen ? `
            <div class="mb-6 p-4 rounded-2xl border text-sm leading-relaxed math-content ${isDark ? 'bg-white/[0.03] border-white/[0.08] text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-700'}">
              ${escapeHtml(q.hint)}
            </div>
          ` : ''}

          <div class="space-y-2.5">
            ${q.options.map((opt, idx) => {
              let cls = isDark
                ? 'bg-white/[0.02] border-white/[0.09] hover:border-indigo-400/60 hover:bg-white/[0.05] text-slate-100 cursor-pointer'
                : 'bg-white border-slate-200 hover:border-indigo-600 hover:bg-indigo-50/30 text-slate-900 cursor-pointer';
              let keyCls = isDark
                ? 'bg-white/[0.06] text-slate-300 border-white/[0.1]'
                : 'bg-slate-50 text-slate-600 border-slate-200';
              let statusTag = '';

              if (isAnswered) {
                if (idx === q.correctIndex) {
                  cls = isDark
                    ? 'bg-emerald-500/15 border-emerald-400 text-emerald-50 cursor-default'
                    : 'bg-emerald-50 border-emerald-500 text-emerald-950 cursor-default';
                  keyCls = isDark
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-emerald-600 text-white border-emerald-600';
                  statusTag = `<span class="font-mono text-[11px] font-semibold shrink-0 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}">Correct</span>`;
                } else if (idx === userAns) {
                  cls = isDark
                    ? 'bg-rose-500/15 border-rose-500 text-rose-50 cursor-default'
                    : 'bg-rose-50 border-rose-500 text-rose-950 cursor-default';
                  keyCls = 'bg-rose-600 text-white border-rose-600';
                  statusTag = `<span class="font-mono text-[11px] font-semibold shrink-0 ${isDark ? 'text-rose-400' : 'text-rose-700'}">Incorrect</span>`;
                } else {
                  cls = isDark
                    ? 'bg-transparent border-white/[0.05] text-slate-500 cursor-default'
                    : 'bg-slate-50/40 border-slate-100 text-slate-400 cursor-default';
                  keyCls = isDark
                    ? 'bg-white/[0.02] text-slate-600 border-white/[0.05]'
                    : 'bg-slate-100 text-slate-400 border-slate-200';
                }
              }

              return `
                <button type="button" data-action="select-practice-option" data-option-idx="${idx}" ${isAnswered ? 'disabled' : ''}
                  class="w-full p-4 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${cls}">
                  <div class="flex items-start gap-3">
                    <span class="w-6 h-6 rounded-md border font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 ${keyCls}">
                      ${letters[idx]}
                    </span>
                    <span class="math-content text-sm sm:text-base leading-snug">${escapeHtml(opt)}</span>
                  </div>
                  ${statusTag}
                </button>
              `;
            }).join('')}
          </div>

          ${isAnswered ? `
            <div class="mt-6 p-4 rounded-2xl border ${isDark ? 'bg-indigo-950/30 border-indigo-400/25' : 'bg-indigo-50/70 border-indigo-200'}">
              <div class="font-mono text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-sky-400' : 'text-indigo-700'}">
                ${escapeHtml(t('explanation'))}
              </div>
              <p class="math-content text-sm leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-800'}">
                ${escapeHtml(q.explanation)}
              </p>
            </div>
          ` : ''}

          <div class="mt-7 pt-5 border-t flex items-center justify-between gap-3 ${isDark ? 'border-white/[0.07]' : 'border-slate-200'}">
            <button type="button" data-action="prev-practice" ${s.currentIdx === 0 ? 'disabled' : ''}
              class="px-4 py-2 rounded-xl border text-xs font-medium ${s.currentIdx === 0 ? (isDark ? 'border-white/[0.05] text-slate-600 cursor-not-allowed' : 'border-slate-200 text-slate-300 cursor-not-allowed') : (isDark ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-slate-200 cursor-pointer' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 cursor-pointer')}">
              ← ${escapeHtml(t('prevQuestion'))}
            </button>
            ${isLast ? `
              <button type="button" data-action="finish-assessment"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer">
                <span>${escapeHtml(t('finishAnalytics'))}</span>
                ${ICONS.arrowRight}
              </button>
            ` : `
              <button type="button" data-action="next-practice"
                class="px-5 py-2.5 rounded-xl ${isAnswered ? 'btn-primary' : (isDark ? 'bg-white/[0.07] hover:bg-white/[0.12] text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-800')} font-semibold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer">
                <span>${isAnswered ? escapeHtml(t('nextQuestion')) : 'Skip →'}</span>
                ${isAnswered ? ICONS.arrowRight : ''}
              </button>
            `}
          </div>
        </div>
      </main>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   5. OFFICIAL NTA CBT EXAM ROOM (CLINICAL ZERO-ANIMATION UI)
   -------------------------------------------------------------------------- */
export function renderOfficialCbtMode() {
  const s = state.session;
  const q = s.questions[s.currentIdx];
  const letters = ['A', 'B', 'C', 'D'];
  const isNumerical = q.type === 'numerical';

  const counts = { not_visited: 0, not_answered: 0, answered: 0, marked: 0, answered_marked: 0 };
  s.cbtStatuses.forEach(st => counts[st]++);

  function paletteBtn(idx) {
    const st = s.cbtStatuses[idx];
    const isCur = idx === s.currentIdx;
    const ring = isCur ? 'ring-2 ring-offset-1 ring-blue-600' : '';
    if (st === 'answered') {
      return `<button type="button" data-action="cbt-jump" data-idx="${idx}" aria-label="Question ${idx + 1}, Answered" class="w-9 h-9 bg-green-600 text-white text-xs font-bold rounded flex items-center justify-center cursor-pointer ${ring}">${idx + 1}</button>`;
    }
    if (st === 'not_answered') {
      return `<button type="button" data-action="cbt-jump" data-idx="${idx}" aria-label="Question ${idx + 1}, Not Answered" class="w-9 h-9 bg-red-600 text-white text-xs font-bold rounded-t-xl rounded-b-sm flex items-center justify-center cursor-pointer ${ring}">${idx + 1}</button>`;
    }
    if (st === 'marked') {
      return `<button type="button" data-action="cbt-jump" data-idx="${idx}" aria-label="Question ${idx + 1}, Marked for Review" class="w-9 h-9 bg-purple-700 text-white text-xs font-bold rounded-full flex items-center justify-center cursor-pointer ${ring}">${idx + 1}</button>`;
    }
    if (st === 'answered_marked') {
      return `
        <button type="button" data-action="cbt-jump" data-idx="${idx}" aria-label="Question ${idx + 1}, Answered and Marked for Review" class="relative w-9 h-9 bg-purple-700 text-white text-xs font-bold rounded-full flex items-center justify-center cursor-pointer ${ring}">
          ${idx + 1}
          <span class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border border-white flex items-center justify-center text-[8px] text-white font-bold">✓</span>
        </button>
      `;
    }
    return `<button type="button" data-action="cbt-jump" data-idx="${idx}" aria-label="Question ${idx + 1}, Not Visited" class="w-9 h-9 bg-white text-gray-800 border border-gray-300 text-xs font-bold rounded flex items-center justify-center cursor-pointer ${ring}">${idx + 1}</button>`;
  }

  const keypadKeys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '.', '⌫'];

  return `
    <div class="min-h-screen flex flex-col bg-[#F3F4F6] text-gray-900 select-none">
      <header class="bg-[#1E3A8A] text-white px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 shadow">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-8 h-8 rounded bg-white text-[#1E3A8A] font-bold flex items-center justify-center shrink-0">
            ${ICONS.logo}
          </div>
          <div class="min-w-0">
            <div class="text-sm sm:text-base font-bold tracking-tight truncate">${escapeHtml(s.title)}</div>
            <div class="text-[11px] text-blue-200 hidden sm:block">National Testing Agency (NTA) Computer-Based Examination Interface</div>
          </div>
        </div>

        <div class="flex items-center gap-2 sm:gap-3 shrink-0">
          ${s.tabViolations > 0 ? `
            <span class="px-2.5 py-1 rounded bg-red-600 text-white font-mono text-xs font-bold">
              Warnings: ${s.tabViolations}/${MAX_CBT_VIOLATIONS}
            </span>
          ` : ''}
          <div class="bg-[#172554] border border-blue-400/40 px-3 py-1.5 rounded flex items-center gap-2 font-mono text-xs sm:text-sm">
            <span class="text-blue-200 hidden sm:inline">Time Left:</span>
            <span id="liveClock" class="font-bold text-amber-300 text-sm sm:text-base">${formatClock(s.remainingSeconds)}</span>
          </div>
          <button type="button" data-action="toggle-cbt-palette" class="lg:hidden px-2.5 py-1.5 rounded bg-blue-700 hover:bg-blue-600 text-xs font-bold cursor-pointer">
            Palette (${s.questions.length})
          </button>
          <button type="button" data-action="open-cbt-submit" class="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer">
            Submit Test
          </button>
        </div>
      </header>

      <div class="bg-[#E5EEF9] border-b border-blue-200 px-3 sm:px-6 py-1.5 flex items-center justify-between gap-3 overflow-x-auto">
        <div class="flex items-center gap-1.5">
          ${s.sections.map(sec => {
            const isActiveSec = q.subject === sec.name;
            return `
              <button type="button" data-action="cbt-jump" data-idx="${sec.startIdx}"
                class="px-3.5 py-1.5 rounded text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${isActiveSec ? 'bg-[#2563EB] text-white shadow-xs' : 'bg-white text-[#1E3A8A] border border-blue-200 hover:bg-blue-50'}">
                ${escapeHtml(sec.name)} (${sec.indices.length})
              </button>
            `;
          }).join('')}
        </div>
        <div class="text-xs font-semibold text-gray-700 whitespace-nowrap hidden md:block">
          Marking Scheme: <span class="text-green-700 font-bold">+${s.exam.marking.correct}</span> for Correct,
          <span class="text-red-700 font-bold">${s.exam.marking.wrong}</span> for Incorrect
        </div>
      </div>

      <div class="flex-1 flex flex-col lg:flex-row relative">
        <main class="w-full lg:w-3/4 flex flex-col bg-white border-r border-gray-300">
          <div class="px-5 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <div class="text-sm font-bold text-[#1E3A8A]">
              Question No. ${s.currentIdx + 1}
              <span class="ml-2 text-xs font-normal text-gray-500">(${escapeHtml(q.subject)} • ${escapeHtml(q.chapter)})</span>
            </div>
            <div class="text-xs font-semibold text-gray-600">
              Type: <span class="font-bold text-gray-900">${isNumerical ? 'Numerical Value (Sec B)' : 'Single Choice MCQ (Sec A)'}</span>
            </div>
          </div>

          <div class="flex-1 p-5 sm:p-7 overflow-y-auto cbt-scroll">
            <div class="math-content text-base sm:text-lg font-medium text-gray-900 leading-relaxed whitespace-pre-line pb-5 mb-5 border-b border-gray-200">
              ${escapeHtml(q.question)}
            </div>

            ${isNumerical ? `
              <div class="max-w-sm bg-gray-50 border border-gray-300 rounded p-4">
                <label for="cbtNumericalInput" class="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                  Enter Numerical Value (Click Save &amp; Next to Commit)
                </label>
                <input id="cbtNumericalInput" type="text" readonly value="${s.cbtTempSelection !== null ? escapeHtml(s.cbtTempSelection) : ''}"
                  placeholder="Use keypad below..."
                  class="w-full px-3.5 py-2.5 bg-white border-2 border-[#2563EB] rounded font-mono text-lg font-bold text-gray-900 mb-3" />
                <div class="grid grid-cols-3 gap-1.5">
                  ${keypadKeys.map(k => `
                    <button type="button" data-action="cbt-keypad" data-key="${k}"
                      class="py-2 bg-white hover:bg-blue-50 border border-gray-300 rounded font-mono text-sm font-bold text-gray-900 cursor-pointer ${k === '⌫' ? 'col-span-2 bg-red-50 text-red-700 border-red-200' : ''}">
                      ${k === '⌫' ? 'Backspace ⌫' : k}
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div id="cbtOptionsContainer" class="space-y-3 max-w-3xl">
                ${q.options.map((opt, idx) => {
                  const checked = s.cbtTempSelection === idx;
                  return `
                    <label data-action="cbt-radio-select" data-option-idx="${idx}"
                      class="cbt-option-label flex items-start gap-3.5 p-3.5 rounded border cursor-pointer ${checked ? 'bg-blue-50 border-[#2563EB]' : 'bg-white border-gray-300 hover:bg-gray-50'}">
                      <input type="radio" name="cbt_radio_${escapeHtml(q.id)}" value="${idx}" ${checked ? 'checked' : ''} class="mt-1 w-4 h-4 accent-[#2563EB] cursor-pointer" />
                      <span class="text-sm sm:text-base text-gray-900 leading-snug">
                        <strong class="mr-1.5 text-gray-700">(${letters[idx]})</strong>
                        <span class="math-content">${escapeHtml(opt)}</span>
                      </span>
                    </label>
                  `;
                }).join('')}
              </div>
            `}
          </div>

          <div class="bg-[#F9FAFB] border-t border-gray-300 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-action="cbt-save-next" class="px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-bold cursor-pointer">
                Save &amp; Next
              </button>
              <button type="button" data-action="cbt-clear" class="px-3.5 py-2 rounded bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 text-xs sm:text-sm font-semibold cursor-pointer">
                Clear Response
              </button>
              <button type="button" data-action="cbt-save-mark" class="px-3.5 py-2 rounded bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-bold cursor-pointer">
                Save &amp; Mark for Review
              </button>
              <button type="button" data-action="cbt-mark-next" class="px-3.5 py-2 rounded bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold cursor-pointer">
                Mark for Review &amp; Next
              </button>
            </div>

            <div class="flex items-center gap-2">
              <button type="button" data-action="cbt-jump" data-idx="${s.currentIdx - 1}" ${s.currentIdx === 0 ? 'disabled' : ''}
                class="px-3 py-2 rounded border border-gray-300 text-xs font-bold ${s.currentIdx === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white hover:bg-gray-100 text-gray-800 cursor-pointer'}">
                &lt;&lt; Back
              </button>
              <button type="button" data-action="cbt-jump" data-idx="${s.currentIdx + 1}" ${s.currentIdx === s.questions.length - 1 ? 'disabled' : ''}
                class="px-3 py-2 rounded border border-gray-300 text-xs font-bold ${s.currentIdx === s.questions.length - 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white hover:bg-gray-100 text-gray-800 cursor-pointer'}">
                Next &gt;&gt;
              </button>
            </div>
          </div>
        </main>

        <aside aria-label="Question Palette" class="${s.mobilePaletteOpen ? 'fixed inset-0 z-40 flex flex-col' : 'hidden'} lg:flex lg:static lg:w-1/4 bg-[#F9FAFB] flex-col justify-between border-l border-gray-300">
          <div class="p-3.5 overflow-y-auto cbt-scroll flex-1">
            <div class="flex items-center justify-between pb-3 mb-3 border-b border-gray-200">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded bg-[#1E3A8A] text-white font-bold text-xs flex items-center justify-center">NTA</div>
                <div>
                  <div class="text-xs font-bold text-gray-900 truncate max-w-[140px]">${escapeHtml(state.auth.profile?.full_name || state.auth.user?.email?.split('@')[0] || 'Candidate')}</div>
                  <div class="text-[11px] text-gray-500 font-mono">ID: ${escapeHtml((state.auth.user?.id || 'GUEST-CBT').slice(0, 8).toUpperCase())}</div>
                </div>
              </div>
              <button type="button" data-action="toggle-cbt-palette" class="lg:hidden px-2.5 py-1 rounded bg-gray-200 text-xs font-bold cursor-pointer">Close</button>
            </div>

            <div class="grid grid-cols-2 gap-2 text-[11px] text-gray-700 bg-white p-2.5 rounded border border-gray-200 mb-3.5">
              <div class="flex items-center gap-1.5">
                <span class="w-5 h-5 bg-white border border-gray-300 rounded text-[10px] font-bold flex items-center justify-center shrink-0">${counts.not_visited}</span>
                <span>Not Visited</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-5 h-5 bg-red-600 text-white rounded-t-lg rounded-b-xs text-[10px] font-bold flex items-center justify-center shrink-0">${counts.not_answered}</span>
                <span>Not Answered</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-5 h-5 bg-green-600 text-white rounded text-[10px] font-bold flex items-center justify-center shrink-0">${counts.answered}</span>
                <span>Answered</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-5 h-5 bg-purple-700 text-white rounded-full text-[10px] font-bold flex items-center justify-center shrink-0">${counts.marked}</span>
                <span>Marked</span>
              </div>
              <div class="col-span-2 flex items-center gap-1.5">
                <span class="relative w-5 h-5 bg-purple-700 text-white rounded-full text-[10px] font-bold flex items-center justify-center shrink-0">
                  ${counts.answered_marked}
                  <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border border-white"></span>
                </span>
                <span>Answered &amp; Marked (Evaluated)</span>
              </div>
            </div>

            <div class="bg-[#1E3A8A] text-white text-xs font-bold px-3 py-1.5 rounded-t">
              Question Palette
            </div>
            <div class="bg-white border border-t-0 border-gray-300 rounded-b p-3 grid grid-cols-5 gap-2">
              ${s.questions.map((_, i) => paletteBtn(i)).join('')}
            </div>
          </div>

          <div class="p-3.5 border-t border-gray-300 bg-white">
            <button type="button" data-action="open-cbt-submit" class="w-full py-2.5 rounded bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs sm:text-sm font-bold cursor-pointer">
              Submit Exam
            </button>
          </div>
        </aside>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   6. ANALYTICS VIEW
   -------------------------------------------------------------------------- */
export function renderAnalytics() {
  const isDark = state.theme === 'dark';
  const s = state.session;
  const a = computeAnalytics(s);
  const letters = ['A', 'B', 'C', 'D'];

  const radius = 50;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ - (a.accuracy / 100) * circ;
  const ringStroke = a.accuracy >= 80 ? '#10B981' : a.accuracy >= 50 ? '#F59E0B' : '#F43F5E';

  const visibleItems = a.items.filter(item => {
    if (state.analyticsFilter === 'incorrect') return item.outcome === 'incorrect';
    if (state.analyticsFilter === 'unattempted') return item.outcome === 'unattempted';
    return true;
  });

  return `
    ${renderMinimalNavbar()}
    <main class="max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 flex-1 view-enter">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div class="text-xs font-mono uppercase tracking-wider mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}">
            ${escapeHtml(t('analyticsBadge'))} • ${escapeHtml(s.title)}
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="font-display text-3xl sm:text-4xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('analyticsTitle'))}</h1>
            ${performanceBadge(a.accuracy, isDark)}
          </div>
        </div>
        <button type="button" data-action="go-hub"
          class="px-5 py-2.5 rounded-xl btn-primary font-semibold text-sm cursor-pointer">
          ← ${escapeHtml(t('backHub'))}
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
        <div class="lg:col-span-4 surface-panel rounded-3xl p-6 flex items-center gap-5">
          <div class="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg class="w-28 h-28 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="${radius}" stroke="${isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0'}" stroke-width="9" fill="none" />
              <circle class="ring-progress" cx="60" cy="60" r="${radius}" stroke="${ringStroke}" stroke-width="9" fill="none"
                stroke-linecap="round"
                stroke-dasharray="${circ}"
                stroke-dashoffset="${dashOffset}" />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span class="font-mono text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${a.accuracy}%</span>
              <span class="text-[10px] font-mono uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(t('accuracy'))}</span>
            </div>
          </div>
          <div>
            <div class="text-xs font-mono uppercase mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(t('score'))}</div>
            <div class="font-mono text-2xl sm:text-3xl font-bold leading-none ${isDark ? 'text-white' : 'text-slate-900'}">
              ${a.score}<span class="text-sm font-normal ${isDark ? 'text-slate-500' : 'text-slate-400'}"> / ${a.maxScore}</span>
            </div>
            <div class="mt-3 flex flex-wrap gap-1.5 font-mono text-xs">
              <span class="px-2 py-0.5 rounded ${isDark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-emerald-700'}">${a.correct} ✓</span>
              <span class="px-2 py-0.5 rounded ${isDark ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-rose-700'}">${a.wrong} ✕</span>
              <span class="px-2 py-0.5 rounded ${isDark ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-100 text-slate-600'}">${a.unattempted} —</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="surface-panel rounded-3xl p-5 flex flex-col justify-between">
            <div class="flex items-center justify-between ${isDark ? 'text-slate-400' : 'text-slate-500'}">
              <span class="text-xs font-mono uppercase">${escapeHtml(t('avgTimePerQ'))}</span>
              ${ICONS.clock}
            </div>
            <div class="mt-4">
              <div class="font-mono text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${a.avgTimePerQ > 0 ? `${a.avgTimePerQ}s` : '—'}</div>
              <div class="text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}">
                ${formatDurationHuman(a.timeSpentSec)} / ${formatDurationHuman(s.allocatedSeconds)}
              </div>
            </div>
          </div>

          <div class="surface-panel rounded-3xl p-5 flex flex-col justify-between">
            <div class="flex items-center justify-between ${isDark ? 'text-slate-400' : 'text-slate-500'}">
              <span class="text-xs font-mono uppercase">${escapeHtml(t('weakestChapter'))}</span>
              ${ICONS.target}
            </div>
            <div class="mt-4">
              ${a.weakest ? `
                <div class="text-sm font-semibold leading-snug ${isDark ? 'text-rose-300' : 'text-rose-600'}">${escapeHtml(a.weakest.name)}</div>
                <div class="font-mono text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}">${a.weakest.correct}/${a.weakest.total} (${a.weakest.pct}%)</div>
              ` : `
                <div class="text-sm font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}">${escapeHtml(t('allStrong'))}</div>
                <div class="font-mono text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}">100% accuracy</div>
              `}
            </div>
          </div>

          <div class="surface-panel rounded-3xl p-5 flex flex-col justify-between">
            <div class="flex items-center justify-between ${isDark ? 'text-slate-400' : 'text-slate-500'}">
              <span class="text-xs font-mono uppercase">${escapeHtml(t('integrity'))}</span>
              ${ICONS.shield}
            </div>
            <div class="mt-4">
              ${s.mode === 'cbt' ? `
                <div class="text-sm font-semibold ${s.tabViolations === 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')}">
                  ${s.tabViolations === 0 ? escapeHtml(t('cleanProctor')) : `${s.tabViolations} Alert(s)`}
                </div>
                <div class="text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}">
                  ${s.tabViolations === 0 ? 'Fullscreen verified' : escapeHtml(s.violationLogs.join(' • '))}
                </div>
              ` : `
                <div class="text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">Practice Mode</div>
                <div class="text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}">Completed</div>
              `}
            </div>
          </div>
        </div>
      </div>

      <div class="surface-panel rounded-3xl p-6 mb-6">
        <h2 class="font-display text-base font-bold mb-5 ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('chapterMastery'))}</h2>
        <div class="space-y-4">
          ${a.chapters.map(ch => {
            const barColor = ch.pct >= 80 ? 'bg-emerald-500' : ch.pct >= 50 ? 'bg-amber-400' : 'bg-rose-500';
            return `
              <div>
                <div class="flex items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
                  <span class="font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}">${escapeHtml(ch.name)}</span>
                  <span class="font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}">${ch.correct}/${ch.total} (${ch.pct}%)</span>
                </div>
                <div class="w-full h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/[0.06]' : 'bg-slate-200'}">
                  <div class="h-full w-full rounded-full bar-progress ${barColor}" style="transform:scaleX(${ch.pct / 100})"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="surface-panel rounded-3xl p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 class="font-display text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('solutionAudit'))}</h2>
          <div class="inline-flex p-1 rounded-xl border font-mono text-xs ${isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-slate-100 border-slate-200'}">
            ${[
              { id: 'all', label: `${t('filterAll')} (${a.items.length})` },
              { id: 'incorrect', label: `${t('filterWrong')} (${a.wrong})` },
              { id: 'unattempted', label: `${t('filterLeft')} (${a.unattempted})` }
            ].map(f => `
              <button type="button" data-action="set-analytics-filter" data-filter="${f.id}"
                class="px-3 py-1 rounded-lg font-medium cursor-pointer ${state.analyticsFilter === f.id ? (isDark ? 'bg-slate-800 text-white' : 'bg-white text-slate-900 shadow-xs') : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')}">
                ${escapeHtml(f.label)}
              </button>
            `).join('')}
          </div>
        </div>

        ${visibleItems.length === 0 ? `
          <div class="py-10 text-center">
            ${emptyStateIllustration(isDark)}
            <div class="text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}">No questions match this filter.</div>
          </div>
        ` : `
          <div class="space-y-4">
            ${visibleItems.map(({ q, idx, userVal, outcome, delta }) => {
              const badgeCls = outcome === 'correct'
                ? (isDark ? 'text-emerald-400' : 'text-emerald-700')
                : outcome === 'incorrect'
                  ? (isDark ? 'text-rose-400' : 'text-rose-700')
                  : (isDark ? 'text-slate-400' : 'text-slate-500');
              const isNum = s.mode === 'cbt' && q.type === 'numerical';
              const userDisp = userVal === undefined
                ? t('unattempted')
                : (isNum ? String(userVal) : `(${letters[userVal]}) ${q.options[userVal]}`);
              const correctDisp = isNum
                ? String(q.numericalAnswer)
                : `(${letters[q.correctIndex]}) ${q.options[q.correctIndex]}`;

              return `
                <div class="p-5 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50/70 border-slate-200/80'}">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
                    <div class="flex items-center gap-2.5 font-mono">
                      <span class="font-bold ${isDark ? 'text-white' : 'text-slate-900'}">Q${idx + 1}</span>
                      <span class="font-semibold ${badgeCls}">${outcome.toUpperCase()} (${delta > 0 ? '+' : ''}${delta})</span>
                      <span class="${isDark ? 'text-slate-500' : 'text-slate-400'}">• ${escapeHtml(q.chapter)}</span>
                    </div>
                    <button type="button" data-action="ask-doubt-index" data-idx="${idx}"
                      class="px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${isDark ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-sky-300' : 'bg-white hover:bg-slate-100 border-slate-200 text-indigo-600'}">
                      ${ICONS.sparkle}
                      <span>${escapeHtml(t('askDoubt'))}</span>
                    </button>
                  </div>

                  <div class="math-content text-sm sm:text-base font-medium whitespace-pre-line mb-3.5 ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(q.question)}</div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm mb-3">
                    <div class="p-3 rounded-xl border ${isDark ? 'bg-black/25 border-white/[0.06]' : 'bg-white border-slate-200'}">
                      <span class="font-mono text-[10px] uppercase block mb-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}">${escapeHtml(t('yourAns'))}</span>
                      <span class="math-content font-medium ${outcome === 'correct' ? (isDark ? 'text-emerald-300' : 'text-emerald-700') : outcome === 'incorrect' ? (isDark ? 'text-rose-300' : 'text-rose-700') : (isDark ? 'text-slate-400' : 'text-slate-500')}">
                        ${escapeHtml(userDisp)}
                      </span>
                    </div>
                    <div class="p-3 rounded-xl border ${isDark ? 'bg-emerald-950/25 border-emerald-500/25' : 'bg-emerald-50/80 border-emerald-200'}">
                      <span class="font-mono text-[10px] uppercase block mb-0.5 ${isDark ? 'text-emerald-400/80' : 'text-emerald-700'}">${escapeHtml(t('correctAns'))}</span>
                      <span class="math-content font-medium ${isDark ? 'text-emerald-300' : 'text-emerald-800'}">${escapeHtml(correctDisp)}</span>
                    </div>
                  </div>

                  <div class="math-content text-xs sm:text-sm p-3.5 rounded-xl border leading-relaxed ${isDark ? 'text-slate-300 bg-black/20 border-white/[0.05]' : 'text-slate-700 bg-white border-slate-200'}">
                    <strong class="font-mono text-xs uppercase mr-1 ${isDark ? 'text-sky-400' : 'text-indigo-600'}">${escapeHtml(t('explanation'))}:</strong>
                    ${escapeHtml(q.explanation)}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    </main>

    ${renderGlobalFooter()}
  `;
}

/* --------------------------------------------------------------------------
   7. MODALS LAYER
   -------------------------------------------------------------------------- */
export function renderConfigPoolBody() {
  const isDark = state.theme === 'dark';
  const pool = getFilteredPool();
  const maxQ = pool.length;
  if (maxQ > 0 && state.configModal.numQuestions > maxQ) state.configModal.numQuestions = maxQ;
  if (maxQ > 0 && state.configModal.numQuestions < 1) state.configModal.numQuestions = Math.min(10, maxQ);

  if (maxQ === 0) {
    return `
      <div class="mb-6 p-5 rounded-2xl border text-center ${isDark ? 'bg-amber-950/20 border-amber-500/30 text-amber-200' : 'bg-amber-50/70 border-amber-200 text-amber-900'}">
        ${emptyStateIllustration(isDark)}
        <div class="text-xs font-medium mb-3">${escapeHtml(t('noMatchDiff'))}</div>
        <button type="button" data-action="reset-config-diff" class="px-3.5 py-1.5 rounded-lg bg-amber-500 text-white font-semibold text-xs cursor-pointer">
          ${escapeHtml(t('resetDiff'))}
        </button>
      </div>
    `;
  }

  const previewTime = estimateFairDuration(pool, state.configModal.numQuestions);
  const presets = [5, 10, 20, maxQ].filter((v, i, arr) => v > 0 && v <= maxQ && arr.indexOf(v) === i);

  return `
    <div class="mb-6">
      <div class="flex items-center justify-between mb-2">
        <label for="configNumInput" class="text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}">${escapeHtml(t('mcqCountLabel'))}</label>
        <div class="flex items-center gap-1.5">
          <input id="configNumInput" type="number" min="1" max="${maxQ}" value="${state.configModal.numQuestions}"
            data-change-action="set-config-num"
            class="w-14 px-2 py-1 rounded-lg border font-mono text-xs font-bold text-center focus:outline-none ${isDark ? 'bg-white/[0.06] border-white/[0.12] text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}" />
          <span class="font-mono text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}">/ ${maxQ}</span>
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        ${presets.map(p => `
          <button type="button" data-action="set-config-num-preset" data-num="${p}"
            class="px-3 py-1.5 rounded-lg font-mono text-xs font-medium border cursor-pointer ${state.configModal.numQuestions === p ? (isDark ? 'bg-indigo-500 text-white border-indigo-500' : 'bg-indigo-600 text-white border-indigo-600') : (isDark ? 'bg-white/[0.04] text-slate-300 border-white/[0.08]' : 'bg-slate-50 text-slate-700 border-slate-200')}">
            ${p === maxQ ? `${t('allAvailable')} (${maxQ})` : `${p} Qs`}
          </button>
        `).join('')}
      </div>
    </div>

    <div class="mb-6 p-4 rounded-2xl border flex items-center justify-between gap-4 ${isDark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}">
      <div>
        <div class="text-xs font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('fairDuration'))}</div>
        <div class="text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(t('fairDurationSub'))}</div>
      </div>
      <div class="font-mono text-lg font-bold flex items-center gap-1.5 shrink-0 ${isDark ? 'text-sky-400' : 'text-indigo-600'}">
        ${ICONS.clock}
        <span>~${formatDurationHuman(previewTime)}</span>
      </div>
    </div>
  `;
}

export function renderModals() {
  const isDark = state.theme === 'dark';
  let html = '';

  // A. Test Configurator Modal
  if (state.configModal.open) {
    const exam = getExamById(state.selectedExamId);
    const pool = getFilteredPool();
    const maxQ = pool.length;
    const diffNames = [t('diffAll'), t('diffFoundation'), t('diffStandard'), t('diffAdvanced')];
    const cbtAllowed = exam.cbtEnabled;
    const cbtLeft = getRemainingFreeCbtCount();
    const initialPct = (state.configModal.difficultyIdx / 3) * 100;

    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="configModalTitle" class="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop-enter">
        <div class="surface-panel rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto clean-scroll p-6 sm:p-7 modal-panel-enter">
          <div class="flex items-start justify-between mb-6">
            <div>
              <div class="font-mono text-xs mb-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(exam.name)} • ${escapeHtml(exam.marking.label)}</div>
              <h3 id="configModalTitle" class="font-display text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('configTitle'))}</h3>
            </div>
            <button type="button" data-action="close-configurator" aria-label="Close configurator" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}">
              ${ICONS.x}
            </button>
          </div>

          <div class="mb-6">
            <div class="flex items-center justify-between mb-2">
              <label for="configDiffRange" class="text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}">${escapeHtml(t('difficultyLabel'))}</label>
              <span id="configDiffLabel" class="font-mono text-xs font-semibold ${isDark ? 'text-sky-400' : 'text-indigo-600'}">
                ${escapeHtml(diffNames[state.configModal.difficultyIdx])}
              </span>
            </div>
            <input id="configDiffRange" type="range" min="0" max="3" step="0.01" value="${state.configModal.difficultyIdx}"
              style="--slider-pct:${initialPct}%"
              data-input-action="set-config-diff"
              data-change-action="snap-config-diff"
              class="w-full clean-range" />
            <div class="flex justify-between font-mono text-[10px] mt-1.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}">
              <span>All</span><span>Foundation</span><span>Standard</span><span>Advanced</span>
            </div>
          </div>

          <div id="configPoolBody">
            ${renderConfigPoolBody()}
          </div>

          <div class="mb-7">
            <span class="text-xs font-medium block mb-2.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}">${escapeHtml(t('modeLabel'))}</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button id="configModePractice" type="button" data-action="set-config-mode" data-mode="practice" aria-pressed="${state.configModal.mode === 'practice'}"
                class="p-4 rounded-2xl border text-left cursor-pointer ${state.configModal.mode === 'practice' ? (isDark ? 'bg-indigo-500/15 border-sky-400/60' : 'bg-indigo-50/70 border-indigo-600') : (isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-white border-slate-200')}">
                <div class="flex items-center justify-between mb-1">
                  <span class="flex items-center gap-2 text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">
                    ${ICONS.bolt}
                    ${escapeHtml(t('practiceMode'))}
                  </span>
                </div>
                <p class="text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(t('practiceModeDesc'))}</p>
              </button>

              <button id="configModeCbt" type="button" ${cbtAllowed ? `data-action="set-config-mode" data-mode="cbt" aria-pressed="${state.configModal.mode === 'cbt'}"` : 'disabled aria-disabled="true"'}
                class="p-4 rounded-2xl border text-left ${!cbtAllowed ? (isDark ? 'bg-white/[0.01] border-white/[0.05] opacity-60 cursor-not-allowed' : 'bg-slate-50 border-slate-200 opacity-65 cursor-not-allowed') : (state.configModal.mode === 'cbt' ? (isDark ? 'bg-indigo-500/15 border-sky-400/60 cursor-pointer' : 'bg-indigo-50/70 border-indigo-600 cursor-pointer') : (isDark ? 'bg-white/[0.02] border-white/[0.08] cursor-pointer' : 'bg-white border-slate-200 cursor-pointer'))}">
                <div class="flex items-center justify-between mb-1">
                  <span class="flex items-center gap-2 text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">
                    ${cbtAllowed ? ICONS.monitor : ICONS.lock}
                    ${escapeHtml(t('cbtMode'))}
                  </span>
                </div>
                <p class="text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(t('cbtModeDesc'))}</p>
                <div class="mt-2 font-mono text-[11px] ${cbtAllowed ? (isDark ? 'text-sky-400' : 'text-indigo-600') : (isDark ? 'text-slate-500' : 'text-slate-500')}">
                  ${cbtAllowed
                    ? (isSupabaseConfigured && !state.auth.user
                      ? 'Sign in required for Official CBT & history'
                      : (state.cbtProUnlocked || state.auth.profile?.role === 'pro'
                        ? 'Unlimited Access'
                        : `${escapeHtml(t('cbtQuotaLeft'))}: ${cbtLeft}/${MAX_FREE_CBT_ATTEMPTS}`))
                    : escapeHtml(t('cbtLockedNotice'))}
                </div>
              </button>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2.5 pt-4 border-t ${isDark ? 'border-white/[0.07]' : 'border-slate-200'}">
            <button type="button" data-action="close-configurator" class="px-4 py-2.5 rounded-xl font-medium text-sm cursor-pointer ${isDark ? 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
              ${escapeHtml(t('cancel'))}
            </button>
            <button id="configLaunchBtn" type="button" data-action="launch-assessment" ${maxQ === 0 ? 'disabled' : ''}
              class="px-6 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 ${maxQ > 0 ? 'btn-primary cursor-pointer' : (isDark ? 'bg-white/[0.05] text-slate-500 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed')}">
              <span>${escapeHtml(t('launchTest'))}</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // B. Official CBT Quota Modal
  if (state.proGateModalOpen) {
    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="proGateTitle" class="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop-enter">
        <div class="surface-panel rounded-3xl max-w-md w-full p-6 sm:p-7 modal-panel-enter">
          <div class="flex items-start justify-between mb-3">
            <h3 id="proGateTitle" class="font-display text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">Official CBT Limit Reached</h3>
            <button type="button" data-action="close-pro-gate" aria-label="Close modal" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-100 text-slate-600'}">
              ${ICONS.x}
            </button>
          </div>
          <p class="text-xs sm:text-sm leading-relaxed mb-5 ${isDark ? 'text-slate-300' : 'text-slate-600'}">
            You have completed all 15 complimentary Official NTA CBT sessions. Practice Mode remains unlimited.
          </p>
          <div class="flex justify-end gap-2.5">
            ${isDevOfflineMode ? `
              <button type="button" data-action="reset-cbt-quota" class="px-4 py-2 rounded-xl border text-xs font-medium cursor-pointer ${isDark ? 'bg-white/[0.05] border-white/[0.08] text-slate-200' : 'bg-slate-100 border-slate-200 text-slate-700'}">
                Dev: Reset 15 Sessions
              </button>
              <button type="button" data-action="unlock-cbt-demo" class="px-4 py-2 rounded-xl btn-primary text-xs font-semibold cursor-pointer">
                Dev: Unlock CBT
              </button>
            ` : `
              <button type="button" data-action="close-pro-gate" class="px-5 py-2 rounded-xl btn-primary text-xs font-semibold cursor-pointer">
                Continue in Practice Mode
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  // C. Ask Doubt Modal
  if (state.doubtModal.open) {
    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="doubtModalTitle" class="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop-enter">
        <div class="surface-panel rounded-3xl max-w-lg w-full p-6 modal-panel-enter">
          <div class="flex items-start justify-between mb-3">
            <div>
              <h3 id="doubtModalTitle" class="font-display text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('askDoubt'))}</h3>
              <div class="text-xs ${isDark ? 'text-emerald-400' : 'text-emerald-600'}">Question copied to clipboard.</div>
            </div>
            <button type="button" data-action="close-doubt-modal" aria-label="Close Ask Doubt modal" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-100 text-slate-600'}">
              ${ICONS.x}
            </button>
          </div>

          <textarea readonly aria-label="Doubt prompt text" rows="6" class="w-full p-3 rounded-xl border font-mono text-xs mb-4 focus:outline-none ${isDark ? 'bg-black/40 border-white/[0.08] text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}">${escapeHtml(state.doubtModal.promptText)}</textarea>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <button type="button" data-action="copy-doubt-again" class="px-3.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${isDark ? 'bg-white/[0.05] border-white/[0.08] text-white' : 'bg-slate-100 border-slate-200 text-slate-800'}">
              ${ICONS.copy}
              <span>Copy Again</span>
            </button>
            <a href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer"
              class="px-4 py-2 rounded-xl btn-primary text-xs font-semibold inline-flex items-center gap-1.5">
              <span>Open AI Tutor</span>
              ${ICONS.arrowRight}
            </a>
          </div>
        </div>
      </div>
    `;
  }

  // D. Question Bank Manager Modal
  if (state.dbModal.open) {
    const allQs = getAllQuestions();
    const examStats = getAllExams().map(ex => ({
      name: ex.name,
      total: allQs.filter(q => q.exam === ex.id).length,
      subs: ex.subjects.map(s => `${s.name.split(' ')[0]}: ${allQs.filter(q => q.exam === ex.id && q.subject === s.name).length}`).join(' • ')
    }));

    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="dbModalTitle" class="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop-enter">
        <div class="surface-panel rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto clean-scroll p-6 sm:p-7 modal-panel-enter">
          <div class="flex items-start justify-between mb-5">
            <div>
              <div class="font-mono text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}">${allQs.length} Verified Questions • Source: ${escapeHtml(state.dataSourceLabel)}</div>
              <h3 id="dbModalTitle" class="font-display text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(t('navDb'))}</h3>
            </div>
            <button type="button" data-action="close-db-modal" aria-label="Close Question Bank" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-100 text-slate-600'}">
              ${ICONS.x}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
            ${examStats.map(es => `
              <div class="p-3 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
                <div class="flex items-center justify-between text-xs font-semibold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}">
                  <span>${escapeHtml(es.name)}</span>
                  <span class="font-mono ${isDark ? 'text-sky-400' : 'text-indigo-600'}">${es.total}</span>
                </div>
                <div class="text-[11px] leading-snug ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(es.subs)}</div>
              </div>
            `).join('')}
          </div>

          <div class="flex flex-wrap items-center gap-2 mb-3">
            <button type="button" data-action="copy-schema" class="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${isDark ? 'bg-white/[0.05] border-white/[0.08] text-white' : 'bg-slate-100 border-slate-200 text-slate-800'}">
              ${ICONS.copy} <span>Copy Schema</span>
            </button>
            <button type="button" data-action="load-sample-schema" class="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${isDark ? 'bg-white/[0.05] border-white/[0.08] text-slate-200' : 'bg-white border-slate-200 text-slate-700'}">
              <span>Load Sample</span>
            </button>
            <button type="button" data-action="export-json" class="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${isDark ? 'bg-white/[0.05] border-white/[0.08] text-slate-200' : 'bg-white border-slate-200 text-slate-700'}">
              ${ICONS.download} <span>Export JSON</span>
            </button>
            ${state.customQuestions.length > 0 ? `
              <button type="button" data-action="clear-custom-db" class="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${isDark ? 'bg-rose-500/15 border-rose-500/30 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'}">
                Clear Custom (${state.customQuestions.length})
              </button>
            ` : ''}
          </div>

          <textarea id="dbJsonTextarea" aria-label="Paste JSON question object or array" rows="6" placeholder="Paste JSON question object or array..."
            data-input-action="update-db-textarea"
            class="w-full p-3.5 rounded-xl border font-mono text-xs focus:outline-none mb-3 ${isDark ? 'bg-black/45 border-white/[0.08] text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'}">${escapeHtml(state.dbModal.inputText)}</textarea>

          ${state.dbModal.errorMsg ? `
            <div class="mb-3 p-3 rounded-xl border text-xs font-mono ${isDark ? 'bg-rose-950/50 border-rose-500/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}">
              ${escapeHtml(state.dbModal.errorMsg)}
            </div>
          ` : ''}

          <div class="flex justify-end gap-2.5">
            <button type="button" data-action="close-db-modal" class="px-4 py-2 rounded-xl text-xs font-medium cursor-pointer ${isDark ? 'bg-white/[0.05] text-slate-300' : 'bg-slate-100 text-slate-700'}">Close</button>
            <button type="button" data-action="submit-db-import" class="px-5 py-2 rounded-xl btn-primary text-xs font-semibold cursor-pointer">Import Questions</button>
          </div>
        </div>
      </div>
    `;
  }

  // E. Legal, Disclaimer, Privacy & Shortcuts Modal
  if (state.legalModal.open) {
    const tab = state.legalModal.tab;
    const tabs = [
      { id: 'copyright', label: 'Copyright' },
      { id: 'terms', label: 'Terms & Disclaimer' },
      { id: 'privacy', label: 'Privacy Policy' },
      { id: 'shortcuts', label: 'Keyboard Shortcuts' }
    ];

    const bodyByTab = {
      copyright: `
        <h4 class="font-display text-base font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}">Copyright Notice</h4>
        <p class="text-xs sm:text-sm leading-relaxed mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}">
          <strong>© 2026 Quiz Bot. All rights reserved.</strong>
        </p>
        <p class="text-xs sm:text-sm leading-relaxed mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}">
          The Quiz Bot application interface, custom vector graphics, state engine, and original curated practice items are protected by applicable copyright laws.
        </p>
        <p class="text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}">
          Users may export their own imported question banks in JSON format for personal study and classroom use. Redistribution of the compiled application for commercial resale without permission is prohibited.
        </p>
      `,
      terms: `
        <h4 class="font-display text-base font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}">Terms of Use &amp; Academic Disclaimer</h4>
        <p class="text-xs sm:text-sm leading-relaxed mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}">
          Quiz Bot is an <strong>independent educational practice platform</strong> designed to help students prepare for school board and competitive examinations.
        </p>
        <div class="p-3.5 rounded-xl border mb-3 text-xs sm:text-sm leading-relaxed ${isDark ? 'bg-amber-950/25 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'}">
          <strong>Non-Affiliation Notice:</strong> Quiz Bot is <strong>not affiliated with, endorsed by, or officially connected to</strong> the Central Board of Secondary Education (CBSE), National Testing Agency (NTA), National Medical Commission (NMC), Staff Selection Commission (SSC), or Union Public Service Commission (UPSC).
        </div>
        <p class="text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}">
          All syllabus trees reflect active 2026–27 chapter structures for organizational clarity. Chapters marked "Coming Soon" contain zero unverified questions until authenticated batches are imported.
        </p>
      `,
      privacy: `
        <h4 class="font-display text-base font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}">Privacy Policy</h4>
        <p class="text-xs sm:text-sm leading-relaxed mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}">
          Quiz Bot operates <strong>100% client-side in your browser</strong>. We do not collect, transmit, or sell personal information, test scores, or study analytics to external servers.
        </p>
        <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}">
          <li><strong>Local Storage:</strong> Your theme preference, interface language, custom imported JSON questions, and demo CBT session counter are stored exclusively in your browser's <code>localStorage</code>.</li>
          <li><strong>External Links:</strong> Clicking "Open AI Tutor" opens Google Gemini in a new tab; no data is sent automatically unless you paste your copied question prompt.</li>
          <li><strong>Clearing Data:</strong> You can clear custom imported questions anytime inside the Question Bank modal or by clearing your browser site data.</li>
        </ul>
      `,
      shortcuts: `
        <h4 class="font-display text-base font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}">Keyboard Shortcuts Guide</h4>
        <div class="space-y-2 text-xs sm:text-sm">
          <div class="flex items-center justify-between p-2.5 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
            <span class="${isDark ? 'text-slate-300' : 'text-slate-700'}">Select Option A / B / C / D (Practice Mode)</span>
            <kbd class="font-mono px-2 py-0.5 rounded border text-xs ${isDark ? 'bg-white/[0.06] border-white/[0.12] text-sky-300' : 'bg-white border-slate-300 text-slate-800'}">1–4 or A–D</kbd>
          </div>
          <div class="flex items-center justify-between p-2.5 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
            <span class="${isDark ? 'text-slate-300' : 'text-slate-700'}">Toggle Step-by-Step Hint (Practice Mode)</span>
            <kbd class="font-mono px-2 py-0.5 rounded border text-xs ${isDark ? 'bg-white/[0.06] border-white/[0.12] text-sky-300' : 'bg-white border-slate-300 text-slate-800'}">H</kbd>
          </div>
          <div class="flex items-center justify-between p-2.5 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
            <span class="${isDark ? 'text-slate-300' : 'text-slate-700'}">Previous / Next Question (Practice Mode)</span>
            <kbd class="font-mono px-2 py-0.5 rounded border text-xs ${isDark ? 'bg-white/[0.06] border-white/[0.12] text-sky-300' : 'bg-white border-slate-300 text-slate-800'}">← / →</kbd>
          </div>
          <div class="flex items-center justify-between p-2.5 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
            <span class="${isDark ? 'text-slate-300' : 'text-slate-700'}">Close Open Dialog / Modal</span>
            <kbd class="font-mono px-2 py-0.5 rounded border text-xs ${isDark ? 'bg-white/[0.06] border-white/[0.12] text-sky-300' : 'bg-white border-slate-300 text-slate-800'}">Esc</kbd>
          </div>
        </div>
        <p class="mt-3 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}">
          Note: Clipboard and browser shortcut keys are intentionally restricted during Official NTA CBT Mode to mirror real exam-hall proctoring.
        </p>
      `
    };

    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="legalModalTitle" class="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop-enter">
        <div class="surface-panel rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto clean-scroll p-6 sm:p-7 modal-panel-enter">
          <div class="flex items-start justify-between mb-4">
            <h3 id="legalModalTitle" class="font-display text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">Information &amp; Legal</h3>
            <button type="button" data-action="close-legal" aria-label="Close Information dialog" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}">
              ${ICONS.x}
            </button>
          </div>

          <div role="tablist" aria-label="Legal and help sections" class="flex flex-wrap gap-1.5 p-1 rounded-xl border mb-5 ${isDark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-slate-100 border-slate-200'}">
            ${tabs.map(tb => `
              <button type="button" role="tab" aria-selected="${tab === tb.id}" data-action="set-legal-tab" data-tab="${tb.id}"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${tab === tb.id ? (isDark ? 'bg-slate-800 text-white' : 'bg-white text-slate-900 shadow-xs') : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')}">
                ${tb.label}
              </button>
            `).join('')}
          </div>

          <div class="mb-6">
            ${bodyByTab[tab] || bodyByTab.copyright}
          </div>

          <div class="flex justify-end pt-4 border-t ${isDark ? 'border-white/[0.07]' : 'border-slate-200'}">
            <button type="button" data-action="close-legal" class="px-5 py-2 rounded-xl btn-primary text-xs font-semibold cursor-pointer">Done</button>
          </div>
        </div>
      </div>
    `;
  }

  // E2. Auth Modal (Google OAuth, Email/Password, Password Reset, Guest Practice)
  if (state.authModal.open) {
    const am = state.authModal;
    const tab = am.tab;
    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="authModalTitle" class="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop-enter">
        <div class="surface-panel rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto clean-scroll p-6 sm:p-7 modal-panel-enter">
          <div class="flex items-start justify-between mb-4">
            <div>
              <h3 id="authModalTitle" class="font-display text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">
                ${tab === 'signup' ? 'Create Account' : tab === 'reset' ? 'Reset Password' : 'Sign In to Quiz Bot'}
              </h3>
              <p class="text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}">
                Save test history, track weak chapters, and unlock Official NTA CBT.
              </p>
            </div>
            <button type="button" data-action="close-auth-modal" aria-label="Close Sign In dialog" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-100 text-slate-600'}">
              ${ICONS.x}
            </button>
          </div>

          ${tab !== 'reset' ? `
            <button type="button" data-action="auth-google" ${am.busy ? 'disabled' : ''}
              class="w-full py-2.5 px-4 rounded-xl border font-semibold text-xs sm:text-sm flex items-center justify-center gap-2.5 mb-4 transition-colors cursor-pointer ${isDark ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.12] text-white' : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'}">
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
              </svg>
              <span>Continue with Google</span>
            </button>

            <div class="relative flex items-center justify-center my-4">
              <div class="border-t w-full ${isDark ? 'border-white/[0.08]' : 'border-slate-200'}"></div>
              <span class="px-2.5 text-[11px] font-mono uppercase shrink-0 ${isDark ? 'text-slate-500 bg-[#0F172A]' : 'text-slate-400 bg-white'}">or with email</span>
              <div class="border-t w-full ${isDark ? 'border-white/[0.08]' : 'border-slate-200'}"></div>
            </div>
          ` : ''}

          <div class="space-y-3 mb-4">
            ${tab === 'signup' ? `
              <div>
                <label for="authFullName" class="block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}">Full Name</label>
                <input id="authFullName" type="text" value="${escapeHtml(am.fullName)}" data-input-action="auth-fullname" placeholder="Aarav Sharma"
                  class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${isDark ? 'bg-black/35 border-white/[0.1] text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}" />
              </div>
            ` : ''}

            <div>
              <label for="authEmail" class="block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}">Email Address</label>
              <input id="authEmail" type="email" value="${escapeHtml(am.email)}" data-input-action="auth-email" placeholder="student@example.com"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${isDark ? 'bg-black/35 border-white/[0.1] text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}" />
            </div>

            ${tab !== 'reset' ? `
              <div>
                <label for="authPassword" class="block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}">Password</label>
                <input id="authPassword" type="password" value="${escapeHtml(am.password)}" data-input-action="auth-password" placeholder="••••••••"
                  class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${isDark ? 'bg-black/35 border-white/[0.1] text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}" />
              </div>
            ` : ''}
          </div>

          ${am.errorMsg ? `
            <div class="mb-3 p-3 rounded-xl border text-xs ${isDark ? 'bg-rose-950/50 border-rose-500/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}">
              ${escapeHtml(am.errorMsg)}
            </div>
          ` : ''}

          ${am.infoMsg ? `
            <div class="mb-3 p-3 rounded-xl border text-xs ${isDark ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}">
              ${escapeHtml(am.infoMsg)}
            </div>
          ` : ''}

          <button type="button" data-action="auth-submit-email" ${am.busy ? 'disabled' : ''}
            class="w-full py-2.5 rounded-xl btn-primary text-sm font-semibold cursor-pointer mb-4">
            ${am.busy ? 'Please wait...' : tab === 'signup' ? 'Create Account' : tab === 'reset' ? 'Send Reset Link' : 'Sign In'}
          </button>

          <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}">
            ${tab === 'signin' ? `
              <button type="button" data-action="set-auth-tab" data-tab="signup" class="hover:underline cursor-pointer">Need an account? Sign Up</button>
              <button type="button" data-action="set-auth-tab" data-tab="reset" class="hover:underline cursor-pointer">Forgot password?</button>
            ` : `
              <button type="button" data-action="set-auth-tab" data-tab="signin" class="hover:underline cursor-pointer">Back to Sign In</button>
            `}
          </div>

          <div class="pt-3 border-t text-center ${isDark ? 'border-white/[0.08]' : 'border-slate-200'}">
            <button type="button" data-action="auth-guest" class="text-xs font-medium hover:underline cursor-pointer ${isDark ? 'text-slate-300' : 'text-slate-600'}">
              Continue in Guest Practice Mode (no history sync)
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // E3. Profile & Account Dashboard Drawer
  if (state.profileDrawerOpen && state.auth.user) {
    const u = state.auth.user;
    const p = state.auth.profile;
    const attempts = state.auth.attempts || [];
    const cbtUsed = Number(p?.cbt_sessions_used || 0);

    // Aggregate weak chapters from saved attempts
    const chAgg = new Map();
    attempts.forEach(att => {
      const breakdown = Array.isArray(att.chapter_breakdown) ? att.chapter_breakdown : [];
      breakdown.forEach(ch => {
        if (!chAgg.has(ch.name)) chAgg.set(ch.name, { name: ch.name, correct: 0, total: 0 });
        const cur = chAgg.get(ch.name);
        cur.correct += Number(ch.correct || 0);
        cur.total += Number(ch.total || 0);
      });
    });
    const weakChapters = Array.from(chAgg.values())
      .map(c => ({ ...c, pct: c.total > 0 ? Math.round((c.correct / c.total) * 100) : 0 }))
      .filter(c => c.pct < 80)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 4);

    // Accuracy trend (last 8 attempts chronological)
    const trend = [...attempts].slice(0, 8).reverse();

    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="profileDrawerTitle" class="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex justify-end modal-backdrop-enter">
        <div class="surface-panel w-full max-w-md h-full overflow-y-auto clean-scroll p-6 flex flex-col justify-between border-l modal-panel-enter">
          <div>
            <div class="flex items-start justify-between mb-6">
              <div>
                <div class="font-mono text-[11px] uppercase tracking-wider ${isDark ? 'text-sky-400' : 'text-indigo-600'}">
                  ${escapeHtml(p?.role || 'student')} Account
                </div>
                <h3 id="profileDrawerTitle" class="font-display text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}">
                  ${escapeHtml(p?.full_name || u.email?.split('@')[0] || 'Student')}
                </h3>
                <div class="text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}">${escapeHtml(u.email || '')}</div>
              </div>
              <button type="button" data-action="close-profile" aria-label="Close Account Dashboard" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-100 text-slate-600'}">
                ${ICONS.x}
              </button>
            </div>

            <div class="grid grid-cols-2 gap-3 mb-6">
              <div class="p-3.5 rounded-2xl border ${isDark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}">
                <div class="text-[11px] font-mono uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}">Saved Tests</div>
                <div class="font-mono text-xl font-bold mt-1 ${isDark ? 'text-white' : 'text-slate-900'}">${attempts.length}</div>
              </div>
              <div class="p-3.5 rounded-2xl border ${isDark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}">
                <div class="text-[11px] font-mono uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}">CBT Quota Used</div>
                <div class="font-mono text-xl font-bold mt-1 ${isDark ? 'text-sky-400' : 'text-indigo-600'}">
                  ${p?.role === 'pro' ? 'Unlimited' : `${cbtUsed} / ${MAX_FREE_CBT_ATTEMPTS}`}
                </div>
              </div>
            </div>

            <div class="mb-6">
              <h4 class="font-display text-sm font-bold mb-2.5 ${isDark ? 'text-white' : 'text-slate-900'}">Accuracy Trend</h4>
              ${trend.length === 0 ? `
                <div class="p-4 rounded-2xl border text-xs ${isDark ? 'bg-white/[0.02] border-white/[0.07] text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'}">
                  Complete a test while signed in to see your accuracy trend.
                </div>
              ` : `
                <div class="p-4 rounded-2xl border flex items-end gap-2 h-28 ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
                  ${trend.map(att => {
                    const pct = Math.max(8, Number(att.accuracy || 0));
                    const barCls = att.accuracy >= 80 ? 'bg-emerald-500' : att.accuracy >= 50 ? 'bg-amber-400' : 'bg-rose-500';
                    return `
                      <div class="flex-1 flex flex-col items-center gap-1 h-full justify-end" title="${escapeHtml(att.title)}: ${att.accuracy}%">
                        <span class="font-mono text-[9px] ${isDark ? 'text-slate-400' : 'text-slate-500'}">${att.accuracy}%</span>
                        <div class="w-full rounded-t ${barCls}" style="height:${pct}%"></div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>

            <div class="mb-6">
              <h4 class="font-display text-sm font-bold mb-2.5 ${isDark ? 'text-white' : 'text-slate-900'}">Focus Chapters</h4>
              ${weakChapters.length === 0 ? `
                <div class="p-3.5 rounded-2xl border text-xs ${isDark ? 'bg-white/[0.02] border-white/[0.07] text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'}">
                  No weak chapters flagged yet.
                </div>
              ` : `
                <div class="space-y-2">
                  ${weakChapters.map(ch => `
                    <div class="p-3 rounded-xl border flex items-center justify-between text-xs ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
                      <span class="font-medium truncate pr-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}">${escapeHtml(ch.name)}</span>
                      <span class="font-mono font-semibold shrink-0 ${isDark ? 'text-rose-400' : 'text-rose-600'}">${ch.pct}%</span>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <div class="mb-6">
              <h4 class="font-display text-sm font-bold mb-2.5 ${isDark ? 'text-white' : 'text-slate-900'}">Recent History</h4>
              ${attempts.length === 0 ? `
                <div class="p-3.5 rounded-2xl border text-xs ${isDark ? 'bg-white/[0.02] border-white/[0.07] text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'}">
                  No submitted tests yet.
                </div>
              ` : `
                <div class="space-y-2 max-h-56 overflow-y-auto clean-scroll pr-1">
                  ${attempts.slice(0, 10).map(att => `
                    <div class="p-3 rounded-xl border text-xs ${isDark ? 'bg-white/[0.02] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}">
                      <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}">${escapeHtml(att.title)}</span>
                        <span class="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded ${att.mode === 'cbt' ? (isDark ? 'bg-sky-500/20 text-sky-300' : 'bg-indigo-100 text-indigo-700') : (isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-700')}">${escapeHtml(att.mode)}</span>
                      </div>
                      <div class="flex items-center justify-between font-mono text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}">
                        <span>Score: ${att.score}/${att.max_score} (${att.accuracy}%)</span>
                        <span>${att.submitted_at ? new Date(att.submitted_at).toLocaleDateString() : ''}</span>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>

          <div class="pt-4 border-t space-y-2.5 ${isDark ? 'border-white/[0.08]' : 'border-slate-200'}">
            <button type="button" data-action="auth-signout" class="w-full py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${isDark ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.1] text-white' : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'}">
              Sign Out
            </button>
            ${state.deleteConfirmOpen ? `
              <div class="p-3 rounded-xl border text-xs ${isDark ? 'bg-rose-950/40 border-rose-500/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-900'}">
                <p class="mb-2 font-medium">Permanently delete your account and all test history?</p>
                <div class="flex gap-2">
                  <button type="button" data-action="cancel-delete-confirm" class="flex-1 py-1.5 rounded-lg border text-xs cursor-pointer ${isDark ? 'border-white/15 text-slate-200' : 'border-slate-300 text-slate-700'}">Cancel</button>
                  <button type="button" data-action="confirm-delete-account" class="flex-1 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs cursor-pointer">Yes, Delete</button>
                </div>
              </div>
            ` : `
              <button type="button" data-action="open-delete-confirm" class="w-full py-2 rounded-xl text-xs font-medium cursor-pointer ${isDark ? 'text-rose-400 hover:bg-rose-500/10' : 'text-rose-600 hover:bg-rose-50'}">
                Delete Account
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  // F. CBT Security Violation Modal (CLINICAL ZERO-ANIMATION)
  if (state.view === 'exam' && state.session && state.session.securityWarningOpen) {
    const s = state.session;
    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="cbtWarnTitle" class="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4">
        <div class="bg-white border-2 border-red-600 rounded-lg max-w-md w-full p-6 shadow-2xl text-gray-900">
          <div id="cbtWarnTitle" class="flex items-center gap-2.5 text-red-600 font-bold text-lg mb-2">
            ${ICONS.shield}
            <span>CBT Proctoring Alert</span>
          </div>
          <p class="text-sm text-gray-700 mb-3">
            Alert recorded: <strong>${escapeHtml(s.securityWarningReason)}</strong>. Exiting fullscreen or switching tabs/windows is prohibited during Official NTA CBT Mode.
          </p>
          <div class="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-800 font-semibold mb-5">
            Warning ${s.tabViolations} of ${MAX_CBT_VIOLATIONS}. Reaching ${MAX_CBT_VIOLATIONS} alerts will automatically submit your test.
          </div>
          <div class="flex justify-end">
            <button type="button" data-action="ack-cbt-warning" class="px-5 py-2.5 rounded bg-[#1E3A8A] hover:bg-blue-900 text-white font-bold text-xs sm:text-sm cursor-pointer">
              Resume Fullscreen Exam
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // G. CBT Submit Confirmation Modal (CLINICAL ZERO-ANIMATION)
  if (state.view === 'exam' && state.session && state.session.showSubmitModal) {
    const s = state.session;
    const c = { not_visited: 0, not_answered: 0, answered: 0, marked: 0, answered_marked: 0 };
    s.cbtStatuses.forEach(st => c[st]++);
    html += `
      <div role="dialog" aria-modal="true" aria-labelledby="cbtSubmitTitle" class="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
        <div class="bg-white border border-gray-300 rounded-lg max-w-lg w-full p-6 shadow-xl text-gray-900">
          <h3 id="cbtSubmitTitle" class="text-lg font-bold text-[#1E3A8A] mb-1.5">Confirm Exam Submission</h3>
          <p class="text-xs text-gray-600 mb-4">Review your response summary before locking your test.</p>

          <div class="grid grid-cols-2 gap-2 text-xs font-semibold mb-5">
            <div class="p-3 rounded bg-green-50 border border-green-200 flex justify-between">
              <span>Answered (Evaluated)</span><strong class="text-green-700">${c.answered}</strong>
            </div>
            <div class="p-3 rounded bg-purple-50 border border-purple-200 flex justify-between">
              <span>Ans &amp; Marked (Evaluated)</span><strong class="text-purple-700">${c.answered_marked}</strong>
            </div>
            <div class="p-3 rounded bg-gray-50 border border-gray-200 flex justify-between">
              <span>Marked Only (0 pts)</span><strong class="text-purple-700">${c.marked}</strong>
            </div>
            <div class="p-3 rounded bg-red-50 border border-red-200 flex justify-between">
              <span>Not Answered</span><strong class="text-red-700">${c.not_answered}</strong>
            </div>
            <div class="col-span-2 p-3 rounded bg-gray-100 border border-gray-200 flex justify-between">
              <span>Not Visited</span><strong>${c.not_visited}</strong>
            </div>
          </div>

          <div class="flex justify-end gap-2.5">
            <button type="button" data-action="close-cbt-submit" class="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs sm:text-sm cursor-pointer">
              Resume Test
            </button>
            <button type="button" data-action="finish-assessment" class="px-5 py-2 rounded bg-[#1E3A8A] hover:bg-blue-900 text-white font-bold text-xs sm:text-sm cursor-pointer">
              Confirm &amp; Submit
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return html;
}
